import { limits, paperPrice, prices, topics } from './catalog.mjs'
import { verifyApplePurchase } from './apple-purchases.mjs'
import { cities, messageText, visibleBottle } from './rules.mjs'
import {
  relationship,
  digest,
  fail,
  field,
  lockUsers,
  one,
  requireFriends,
  rows,
  transaction,
  uid
} from './core.mjs'

const hour = 3600000

export function arrival(carrier, now, zone, fromCity, toCity) {
  if (carrier === 'whisper') return now + 6 * hour
  if (carrier === 'pigeon') {
    if (!Object.hasOwn(cities, fromCity) || !Object.hasOwn(cities, toCity))
      fail(422, 'CITY_REQUIRED', '双方需要选择城市')
    const [a, b] = cities[fromCity].map((x) => (x * Math.PI) / 180)
    const [c, d] = cities[toCity].map((x) => (x * Math.PI) / 180)
    const h = Math.sin((a - c) / 2) ** 2 + Math.cos(a) * Math.cos(c) * Math.sin((b - d) / 2) ** 2
    const km = 12742 * Math.asin(Math.sqrt(Math.min(h, 1)))
    return now + Math.min(720, 120 + Math.ceil((km * 60) / 500)) * 60000
  }
  if (!zone) fail(422, 'TIME_ZONE_REQUIRED', '收件人需要先设置时区')
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
    minute: 'numeric',
    second: 'numeric'
  })
  function clock(time) {
    const parts = {}
    for (const part of format.formatToParts(time))
      if (part.type !== 'literal') parts[part.type] = Number(part.value)
    return parts
  }
  if (carrier === 'letter') {
    const day = clock(now)
    const localTarget = Date.UTC(day.year, day.month - 1, day.day + 1, 9)
    let utc = localTarget
    // 用目标日实际偏移换算，覆盖跨夏令时的次日投递。
    for (let i = 0; i < 3; i++) {
      const p = clock(utc)
      utc += localTarget - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
    }
    return utc
  }
  if (carrier !== 'bat') fail(422, 'INVALID_CARRIER', '载体无效')
  let time = now
  let remaining = 2 * hour
  while (remaining > 0) {
    const p = clock(time)
    const limit = hour - (p.minute * 60000 + p.second * 1000 + (time % 1000))
    if (p.hour >= 18 || p.hour < 6) {
      const flying = Math.min(remaining, limit)
      remaining -= flying
      time += flying
    } else time += limit
  }
  return time
}

// 只允许 Apple 已验证的沙盒订单切换当前会话。重新登录默认使用正式钱包。
async function walletCurrency(db, ctx) {
  if (!ctx.session || ctx.publicId !== '83293368') return 'COIN'
  const last = await one(db,
    `SELECT metadata FROM purchase_transactions WHERE app_id=? AND user_id=?
     ORDER BY created_at DESC,id DESC LIMIT 1`, [ctx.app, ctx.me])
  if (last?.metadata?.environment === 'Sandbox' && last.metadata.session === digest(ctx.session)) return 'SANDBOX'
  return 'COIN'
}

async function balance(db, app, me, currency) {
  const wallet = await one(db, 'SELECT balance FROM wallets WHERE app_id=? AND user_id=? AND currency=?',
    [app, me, currency])
  return wallet?.balance ?? '0.00'
}

async function change(db, app, me, currency, amount, type, id, referenceType = 'letter') {
  if (amount === 0) return
  await db.execute(
    'INSERT INTO wallets(id,app_id,user_id,currency,updated_at) VALUES (?,?,?,?,NOW(3)) ON DUPLICATE KEY UPDATE updated_at=NOW(3)',
    [uid(), app, me, currency]
  )
  const result = await rows(
    db,
    'UPDATE wallets SET balance=balance+?,updated_at=NOW(3) WHERE app_id=? AND user_id=? AND currency=? AND balance+?>=0',
    [amount, app, me, currency, amount]
  )
  if (!result.affectedRows) fail(400, 'INSUFFICIENT_BALANCE', '钻石余额不足')
  const after = await balance(db, app, me, currency)
  await db.execute(
    `INSERT INTO wallet_transactions(id,app_id,user_id,type,amount,balance_after,currency,reference_type,reference_id,metadata)
    VALUES (?,?,?,?,?,?,?,?,?,JSON_OBJECT())`,
    [uid(), app, me, type, amount, after, currency, referenceType, id]
  )
  return after
}

async function cancel(db, item) {
  if (item.status === 'cancelled') return
  const result = await rows(
    db,
    "UPDATE doemet_letters SET status='cancelled',cancelled_at=NOW(3) WHERE app_id=? AND id=? AND status='travelling' AND arrival_at>NOW(3)",
    [item.app_id, item.id]
  )
  if (!result.affectedRows) fail(409, 'ALREADY_DELIVERED', '该信件已经到达')
  if (!Number(item.cost)) return
  // 取消或拉黑可能发生在另一次登录后，按原始扣款流水退回原钱包。
  const debit = await one(db,
    `SELECT currency FROM wallet_transactions WHERE app_id=? AND user_id=? AND type='delivery'
     AND reference_type='letter' AND reference_id=?`, [item.app_id, item.sender_id, item.id])
  if (!debit || !['COIN', 'SANDBOX'].includes(debit.currency)) fail(409, 'MISSING_LEDGER', '未找到寄信扣款流水')
  await change(db, item.app_id, item.sender_id, debit.currency, item.cost, 'delivery_refund', item.id)
}

export async function cancelBetween(db, app, left, right) {
  const items = await rows(
    db,
    `SELECT * FROM doemet_letters WHERE app_id=? AND status='travelling' AND arrival_at>NOW(3)
    AND ((sender_id=? AND recipient_id=?) OR (sender_id=? AND recipient_id=?)) FOR UPDATE`,
    [app, left, right, right, left]
  )
  for (const item of items) {
    // 已展开的耳语按已投递处理，删除关系后只能查看原有历史。
    if (item.carrier === 'whisper' && Date.now() >= revealTime(item)) continue
    await cancel(db, item)
  }
}

// 时间和状态都以服务端为准。重启后仍然会处理积压的到期记录。
export async function deliver(pool) {
  return rows(
    pool,
    "UPDATE doemet_letters SET status='arrived' WHERE status='travelling' AND arrival_at<=NOW(3) LIMIT 500"
  )
}

async function ownsPaper(db, app, me, currency) {
  if (await one(db, 'SELECT user_id FROM doemet_papers WHERE app_id=? AND user_id=?', [app, me])) return true
  if (currency === 'SANDBOX') {
    return !!(await one(db, `SELECT id FROM wallet_transactions WHERE app_id=? AND user_id=?
      AND type='paper_pack' AND currency='SANDBOX' LIMIT 1`, [app, me]))
  }
  return false
}

async function paperAndPhoto(db, app, me, body, currency) {
  const paper = body.paper === 'winter' ? 'snow' : (body.paper ?? 'classic')
  if (!['classic', 'moonlit', 'ocean', 'snow'].includes(paper)) fail(422, 'INVALID_PAPER', '信纸无效')
  if (paper !== 'classic' && !(await ownsPaper(db, app, me, currency)))
    fail(403, 'PAPER_LOCKED', '尚未解锁信纸')
  const media = body.mediaId ?? null
  if (
    media !== null &&
    !(await one(
      db,
      "SELECT id FROM Media WHERE appId=? AND id=? AND ownerId=? AND mime LIKE 'image/%' AND deletedAt IS NULL",
      [app, field(media, 36), me]
    ))
  )
    fail(422, 'INVALID_MEDIA', '照片不可用')
  return { paper, media }
}

async function quote(db, app, me, recipient, carrier) {
  if (!Object.hasOwn(prices, carrier)) fail(422, 'INVALID_CARRIER', '请选择载体')
  await lockUsers(db, app, [me, recipient])
  await requireFriends(db, app, me, recipient)
  const from = await one(db, 'SELECT attributes FROM User WHERE appId=? AND id=?', [app, me])
  const to = await one(db, 'SELECT attributes FROM User WHERE appId=? AND id=?', [app, recipient])
  const now = Date.now()
  const zone = carrier === 'bat' ? from.attributes.timeZone : to.attributes.timeZone
  if (carrier === 'bat' && !zone) fail(422, 'SENDER_ZONE_REQUIRED', '请设置自己的时区')
  const due = arrival(carrier, now, zone, from.attributes.cityId, to.attributes.cityId)
  return {
    carrier,
    expectedPrice: prices[carrier],
    sentAt: new Date(now),
    arrivalAt: new Date(due),
    zone: zone || 'UTC'
  }
}

function revealTime(item) {
  if (item.carrier !== 'whisper') return +item.arrival_at
  const count = Array.from(new Intl.Segmenter('und', { granularity: 'grapheme' }).segment(item.body)).length
  if (item.carrier === 'whisper' && count > 0) return +item.sent_at + (6 * hour) / count
  return +item.arrival_at
}
function recallable(item) {
  if (!['travelling', 'arrived'].includes(item.status)) return false
  const elapsed = Date.now() - revealTime(item)
  return elapsed >= 0 && elapsed < 600000
}

function visible(item, me, serverNow) {
  // 收件人只能查看在途信息。逐字展开的耳语仍走原收件箱规则。
  if (serverNow && item.recipient_id === me && item.status === 'travelling' && item.carrier !== 'whisper') {
    return {
      id: item.id,
      senderId: item.sender_id,
      recipientId: item.recipient_id,
      peerName: item.peerName,
      avatarId: item.avatarId,
      carrier: item.carrier,
      sentAt: item.sent_at,
      arrivalAt: item.arrival_at,
      status: item.status,
      serverNow
    }
  }
  let body = item.body
  let mediaId = item.media_id
  if (item.status === 'recalled') {
    body = ''
    mediaId = null
  } else if (item.sender_id !== me && item.status !== 'arrived') {
    if (item.carrier !== 'whisper') fail(404, 'NOT_FOUND', '信件尚不可读')
    // 按完整字素逐步展示，避免截断阿拉伯语附标或组合表情。
    const graphemes = new Intl.Segmenter('und', { granularity: 'grapheme' })
    const text = Array.from(graphemes.segment(body), (part) => part.segment)
    const progress = (Date.now() - item.sent_at.getTime()) / (6 * hour)
    body = text.slice(0, Math.max(0, Math.floor(text.length * progress))).join('')
    mediaId = null
  }
  const letter = {
    id: item.id,
    senderId: item.sender_id,
    recipientId: item.recipient_id,
    carrier: item.carrier,
    body,
    mediaId,
    paper: item.paper === 'snow' ? 'winter' : item.paper,
    canCancel: item.sender_id === me && item.status === 'travelling' && Date.now() < revealTime(item),
    saved: !!item.saved,
    peerName: item.peerName,
    avatarId: item.avatarId,
    canRecall: item.sender_id === me && recallable(item),
    cost: item.cost,
    status: item.status,
    zone: item.zone,
    sentAt: item.sent_at,
    arrivalAt: item.arrival_at,
    readAt: item.read_at,
    cancelledAt: item.cancelled_at
  }
  if (serverNow) letter.serverNow = serverNow
  return letter
}

export function letterRoutes(api, pool) {
  api('GET', '/wallet', 'wallet', async ({ ctx }) => {
    const currency = await walletCurrency(pool, ctx)
    return { currency, balance: await balance(pool, ctx.app, ctx.me, currency) }
  })
  api('GET', '/wallet/products', 'wallet', ({ ctx }) =>
    rows(
      pool,
      `SELECT product_id AS productId,name,price,price_currency AS priceCurrency,grant_amount AS grantAmount,grant_currency AS grantCurrency
    FROM store_products WHERE app_id=? AND active=1 AND deleted_at IS NULL ORDER BY sort_order`,
      [ctx.app]
    )
  )
  api('GET', '/wallet/transactions', 'wallet', async ({ ctx }) =>
    rows(
      pool,
      `SELECT id,type,amount,balance_after AS balanceAfter,currency,reference_id AS referenceId,created_at AS createdAt
    FROM wallet_transactions WHERE app_id=? AND user_id=? AND currency=? ORDER BY created_at DESC,id LIMIT 100`,
      [ctx.app, ctx.me, await walletCurrency(pool, ctx)]
    )
  )
  api('POST', '/wallet/apple/purchases', 'wallet', async ({ ctx, body }) => {
    const { app, me } = ctx
    if (ctx.publicId !== '83293368' || ctx.rules.wallet !== 'on') fail(403, 'WALLET_DISABLED', '钱包不可用')
    const purchase = await verifyApplePurchase(body, me)
    const { verifiedId, productId } = purchase
    const currency = purchase.sandbox ? 'SANDBOX' : 'COIN'
    const orderId = purchase.sandbox ? 'sandbox:' + verifiedId : verifiedId
    const environment = purchase.sandbox ? 'Sandbox' : 'Production'
    const orderStatus = purchase.sandbox ? 'sandbox' : 'completed'

    // 先验单再加锁。交易记录、钱包余额和流水一起提交，重试只回传原流水。
    return transaction(pool, async db => {
      await lockUsers(db, app, [me])
      const prior = await one(db,
        'SELECT id,user_id,product_id,status FROM purchase_transactions WHERE app_id=? AND transaction_id=? FOR UPDATE',
        [app, orderId])
      const purchaseId = prior?.id ?? uid()
      if (prior) {
        if (prior.user_id !== me || prior.product_id !== productId || prior.status !== orderStatus) {
          fail(409, 'PURCHASE_CONFLICT', '交易归属或状态不一致')
        }
      } else {
        const product = await one(db,
          `SELECT product_id,grant_amount FROM store_products WHERE app_id=? AND product_id=? AND active=1
           AND grant_currency='COIN' AND deleted_at IS NULL FOR UPDATE`, [app, productId])
        const amount = Number(product?.grant_amount)
        if (product?.product_id !== productId || !Number.isSafeInteger(amount) || amount <= 0) {
          fail(422, 'INVALID_PRODUCT', '商品尚未配置')
        }
        await db.execute(
          `INSERT INTO purchase_transactions(id,app_id,user_id,transaction_id,product_id,status,amount_granted,metadata)
           VALUES (?,?,?,?,?,?,?,JSON_OBJECT('environment',?,'session',?))`,
          [purchaseId, app, me, orderId, productId, orderStatus, amount, environment, digest(ctx.session)])
        // 首次沙盒购买沿用进入钱包时的余额，此后收支独立，不能改写正式钱包。
        if (purchase.sandbox) {
          const initial = await balance(db, app, me, 'COIN')
          await db.execute(`INSERT INTO wallets(id,app_id,user_id,currency,balance,updated_at)
            VALUES (?,?,?,'SANDBOX',?,NOW(3)) ON DUPLICATE KEY UPDATE updated_at=NOW(3)`,
            [uid(), app, me, initial])
        }
        await change(db, app, me, currency, amount, 'apple_purchase', purchaseId, 'apple_purchase')
      }
      const entry = await one(db,
        `SELECT id,type,amount,balance_after AS balanceAfter,currency,reference_id AS referenceId,created_at AS createdAt
         FROM wallet_transactions WHERE app_id=? AND user_id=? AND currency=? AND reference_type='apple_purchase' AND reference_id=?`,
        [app, me, currency, purchaseId])
      if (!entry) fail(409, 'MISSING_LEDGER', '交易流水待确认')
      const active = await walletCurrency(db, ctx)
      return { ...purchase, status: 'credited', currency: active, balance: Number(await balance(db, app, me, active)), entry }
    })
  })
  api('GET', '/letters/cities', 'letters', async () => Object.keys(cities))
  api('GET', '/letters/papers', 'letters', async ({ ctx }) => ({
    owned: await ownsPaper(pool, ctx.app, ctx.me, await walletCurrency(pool, ctx)),
    price: paperPrice,
    topics,
    limits,
    prices: { ...prices, bottle: 0 }
  }))
  api('POST', '/letters/papers/unlock', 'letters', ({ ctx, body }) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      if (ctx.rules.wallet !== 'on') fail(403, 'WALLET_DISABLED', '钱包不可用')
      await lockUsers(db, app, [me])
      const currency = await walletCurrency(db, ctx)
      if (!(await ownsPaper(db, app, me, currency))) {
        if (body.expectedPrice !== paperPrice) fail(409, 'PRICE_CHANGED', '请确认解锁价格')
        await change(db, app, me, currency, -paperPrice, 'paper_pack', me, 'paper')
        if (currency === 'COIN') await db.execute('INSERT INTO doemet_papers(app_id,user_id) VALUES (?,?)', [app, me])
      }
      return { owned: true, balance: await balance(db, app, me, currency) }
    })
  )
  api('POST', '/letters/quote', 'letters', ({ ctx, body }) =>
    transaction(pool, (db) => quote(db, ctx.app, ctx.me, field(body.recipientId, 36), field(body.carrier, 16)))
  )
  api('POST', '/letters', 'letters', ({ ctx, body }, reply) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      const recipient = field(body.recipientId, 36)
      const requestId = field(body.requestId, 128)
      const carrier = field(body.carrier, 16)
      if (!Object.hasOwn(prices, carrier)) fail(422, 'INVALID_CARRIER', '载体无效')
      const text = messageText(body.body ?? '', limits[carrier], !!body.mediaId)
      const hash = digest(
        JSON.stringify([recipient, carrier, text, body.paper ?? 'classic', body.mediaId ?? null])
      )
      await lockUsers(db, app, [me, recipient])
      const currency = await walletCurrency(db, ctx)
      const old = await one(
        db,
        'SELECT * FROM doemet_letters WHERE app_id=? AND sender_id=? AND request_id=?',
        [app, me, requestId]
      )
      if (old) {
        if (old.digest !== hash) fail(409, 'REQUEST_REUSED', '请求编号已使用')
        const previous = visible(old, me)
        if (Number(old.cost) > 0 && ctx.rules.wallet === 'on') previous.balance = await balance(db, app, me, currency)
        return previous
      }
      const q = await quote(db, app, me, recipient, carrier)
      // 旧客户端只确认价格，新客户端还会核对时区与界面上展示的送达分钟。
      if (
        body.expectedArrivalAt &&
        (body.expectedZone !== q.zone ||
          Math.floor(Date.parse(body.expectedArrivalAt) / 60000) !== Math.floor(+q.arrivalAt / 60000))
      )
        fail(409, 'QUOTE_CHANGED', '到达时间已变化，请重新确认')
      if (q.expectedPrice !== body.expectedPrice) fail(409, 'PRICE_CHANGED', '请重新确认价格')
      if (q.expectedPrice && ctx.rules.wallet !== 'on') fail(403, 'WALLET_DISABLED', '钱包不可用')
      const { paper, media } = await paperAndPhoto(db, app, me, body, currency)
      const id = uid()
      const remaining = await change(db, app, me, currency, -q.expectedPrice, 'delivery', id)
      await db.execute(
        `INSERT INTO doemet_letters(id,app_id,sender_id,recipient_id,request_id,digest,carrier,body,media_id,paper,cost,zone,sent_at,arrival_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          id,
          app,
          me,
          recipient,
          requestId,
          hash,
          carrier,
          text,
          media,
          paper,
          q.expectedPrice,
          q.zone,
          q.sentAt,
          q.arrivalAt
        ]
      )
      await db.execute('DELETE FROM doemet_drafts WHERE app_id=? AND user_id=? AND request_id=?', [
        app,
        me,
        requestId
      ])
      reply.code(201)
      const sent = visible(await one(db, 'SELECT * FROM doemet_letters WHERE id=? AND app_id=?', [id, app]), me)
      if (q.expectedPrice) sent.balance = remaining
      return sent
    })
  )
  api('POST', '/letters/:id/cancel', 'letters', ({ ctx, params }) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      await lockUsers(db, app, [me])
      const item = await one(
        db,
        'SELECT * FROM doemet_letters WHERE app_id=? AND sender_id=? AND id=? FOR UPDATE',
        [app, me, params.id]
      )
      if (!item) fail(404, 'NOT_FOUND', '未找到信件')
      if (item.carrier === 'whisper' && item.status !== 'cancelled' && Date.now() >= revealTime(item))
        fail(409, 'ALREADY_DELIVERED', '已开始展开')
      await cancel(db, item)
      const currency = await walletCurrency(db, ctx)
      return { id: item.id, status: 'cancelled', refund: item.cost, balance: await balance(db, app, me, currency) }
    })
  )
  for (const detail of [false, true]) {
    api('GET', detail ? '/letters/:id' : '/letters', 'letters', async ({ ctx, params, query }) => {
      await deliver(pool)
      const { app, me } = ctx
      const filters = {
        inbox:
          "recipient_id=? AND (status IN ('arrived','recalled') OR (carrier='whisper' AND status='travelling'))",
        travelling: "sender_id=? AND status='travelling'",
        sent: 'sender_id=?',
        saved: `(recipient_id=? OR sender_id=?) AND status='arrived' AND EXISTS (SELECT 1 FROM doemet_actions f WHERE f.app_id=l.app_id AND f.user_id=? AND f.action_type='saved' AND f.target_id=l.id)`
      }
      let condition = filters[query.box || 'inbox']
      if (typeof condition !== 'string') fail(422, 'INVALID_BOX', '无效信箱')
      const journey = query.journey === '1' && (detail || query.box === 'travelling')
      let order = 'sent_at DESC'
      const args = [me, me, me, app]
      if (detail) {
        condition = 'id=? AND (sender_id=? OR (recipient_id=? AND status<>"cancelled"))'
        args.push(params.id, me, me)
      } else if (journey) {
        // 旧版只会渲染寄出的信件。新版先列寄出，再列寄来，各自按发送时间倒序排列。
        condition = "status='travelling' AND (sender_id=? OR (recipient_id=? AND carrier<>'whisper'))"
        args.push(me, me)
        order = '(sender_id=?) DESC, sent_at DESC, id DESC'
      } else if (query.box === 'saved') {
        args.push(me, me, me)
      } else {
        args.push(me)
      }
      args.push(me)
      if (journey && !detail) args.push(me)
      const items = await rows(
        pool,
        `SELECT l.*,
        (SELECT displayName FROM User WHERE appId=l.app_id AND id=IF(l.sender_id=?,l.recipient_id,l.sender_id)) AS peerName,
        (SELECT avatarId FROM User WHERE appId=l.app_id AND id=IF(l.sender_id=?,l.recipient_id,l.sender_id)) AS avatarId,
        EXISTS(SELECT 1 FROM doemet_actions f WHERE f.app_id=l.app_id AND f.user_id=? AND f.action_type='saved' AND f.target_id=l.id) AS saved
        FROM doemet_letters l WHERE app_id=? AND ${condition}
        AND NOT EXISTS (SELECT 1 FROM doemet_actions h WHERE h.app_id=l.app_id AND h.user_id=? AND h.action_type='hideLetter' AND h.ref_id=l.id)
        AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.app_id=l.app_id AND ((b.blocker_id=l.sender_id AND b.blocked_id=l.recipient_id)
          OR (b.blocker_id=l.recipient_id AND b.blocked_id=l.sender_id))) ORDER BY ${order} LIMIT 100`,
        args
      )
      const serverNow = journey ? new Date().toISOString() : undefined
      if (!detail) return items.map((item) => visible(item, me, serverNow))
      if (!items.length) fail(404, 'NOT_FOUND', '信件不可见')
      return visible(items[0], me, serverNow)
    })
  }
  api('POST', '/letters/:id/recall', 'letters', ({ ctx, params }) =>
    transaction(pool, async (db) => {
      const item = await one(
        db,
        'SELECT * FROM doemet_letters WHERE app_id=? AND sender_id=? AND id=? FOR UPDATE',
        [ctx.app, ctx.me, params.id]
      )
      if (!item) fail(404, 'NOT_FOUND', '未找到信件')
      if (item.status === 'recalled') return { status: 'recalled' }
      if (!recallable(item)) fail(409, 'RECALL_EXPIRED', '已超过撤回时间')
      await db.execute("UPDATE doemet_letters SET status='recalled',body='',media_id=NULL WHERE id=?", [
        item.id
      ])
      return { status: 'recalled' }
    })
  )
  for (const method of ['PUT', 'DELETE'])
    api(method, '/letters/:id/save', 'letters', async ({ ctx, params }) => {
      const { app, me } = ctx
      const item = await one(
        pool,
        "SELECT id,sender_id,recipient_id FROM doemet_letters WHERE app_id=? AND id=? AND (sender_id=? OR recipient_id=?) AND status='arrived'",
        [app, params.id, me, me]
      )
      if (!item || (await relationship(pool, app, item.sender_id, item.recipient_id)) === 'blocked')
        fail(404, 'NOT_FOUND', '信件不可见')
      if (method === 'PUT')
        await pool.execute(
          "INSERT INTO doemet_actions(app_id,user_id,action_type,ref_id,target_id) VALUES (?,?,'saved',?,?) ON DUPLICATE KEY UPDATE target_id=target_id",
          [app, me, item.id, item.id]
        )
      else
        await pool.execute(
          "DELETE FROM doemet_actions WHERE app_id=? AND user_id=? AND action_type='saved' AND ref_id=?",
          [app, me, item.id]
        )
      return { saved: method === 'PUT' }
    })
  // 仅隐藏自己的信箱条目，不修改对方的信件或投递状态。兼容旧版浏览器批量迁移。
  api('PUT', '/letters/hidden', 'letters', async ({ ctx, body }) => {
    const ids = body.ids
    if (!Array.isArray(ids) || !ids.length || ids.length > 100) fail(422, 'VALIDATION_ERROR', '信件数量无效')
    const { app, me } = ctx
    const values = ids.map((id) => field(id, 36))
    await pool.execute(
      `INSERT INTO doemet_actions(app_id,user_id,action_type,ref_id,target_id)
       SELECT app_id,?,'hideLetter',id,id FROM doemet_letters
       WHERE app_id=? AND (sender_id=? OR recipient_id=?) AND status IN ('arrived','recalled')
       AND id IN (${values.map(() => '?').join(',')})
       ON DUPLICATE KEY UPDATE target_id=doemet_actions.target_id`,
      [me, app, me, me, ...values]
    )
    return { hidden: true }
  })
  api('GET', '/submissions/:id', 'letters', async ({ ctx, params }) => {
    const result = await one(
      pool,
      "SELECT id,status,'letter' AS kind FROM doemet_letters WHERE app_id=? AND sender_id=? AND request_id=? UNION ALL SELECT id,status,'bottle' FROM doemet_bottles WHERE app_id=? AND user_id=? AND request_id=?",
      [ctx.app, ctx.me, params.id, ctx.app, ctx.me, params.id]
    )
    return result || { status: 'unknown' }
  })
  api('POST', '/letters/:id/read', 'letters', async ({ ctx, params }) => {
    const result = await rows(
      pool,
      `UPDATE doemet_letters l SET l.read_at=COALESCE(l.read_at,NOW(3))
      WHERE l.app_id=? AND l.recipient_id=? AND l.id=? AND l.status='arrived'
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.app_id=l.app_id AND ((b.blocker_id=l.sender_id AND b.blocked_id=l.recipient_id)
        OR (b.blocker_id=l.recipient_id AND b.blocked_id=l.sender_id)))`,
      [ctx.app, ctx.me, params.id]
    )
    if (!result.affectedRows) fail(404, 'NOT_FOUND', '信件不可见')
    return { read: true }
  })
  api('POST', '/bottles', 'bottles', ({ ctx, body }, reply) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      if (body.confirmPublic !== true) fail(422, 'CONFIRM_PUBLIC', '请确认以昵称公开发布')
      const topic = field(body.topic, 100)
      const text = messageText(body.body ?? '', limits.bottle, !!body.mediaId)
      const request = field(body.requestId, 128)
      await lockUsers(db, app, [me])
      const { paper, media } = await paperAndPhoto(db, app, me, body, await walletCurrency(db, ctx))
      const old = await one(db, 'SELECT * FROM doemet_bottles WHERE app_id=? AND user_id=? AND request_id=?', [
        app,
        me,
        request
      ])
      if (old) {
        if (old.body !== text || old.topic !== topic || old.media_id !== media || old.paper !== paper)
          fail(409, 'REQUEST_REUSED', '请求编号已使用')
        if (['preview', 'preview_pending'].includes(old.status)) fail(409, 'REQUEST_REUSED', '请求编号已使用')
        return { id: old.id, status: old.status }
      }
      if (
        await one(db, "SELECT id FROM doemet_bottles WHERE app_id=? AND user_id=? AND status='pending'", [
          app,
          me
        ])
      )
        fail(409, 'BOTTLE_PENDING', '已有待审核的漂流瓶')
      const id = uid()
      await db.execute(
        'INSERT INTO doemet_bottles(id,app_id,user_id,request_id,topic,body,paper,media_id) VALUES (?,?,?,?,?,?,?,?)',
        [id, app, me, request, topic, text, paper, media]
      )
      // 首次真实提交成功才撤下本人的展示瓶，与新瓶一同提交或回滚，保留原正文和照片。
      await db.execute(
        "UPDATE doemet_bottles SET status='cancelled' WHERE app_id=? AND user_id=? AND status='preview_pending'",
        [app, me]
      )
      await db.execute('DELETE FROM doemet_drafts WHERE app_id=? AND user_id=? AND request_id=?', [
        app,
        me,
        request
      ])
      reply.code(201)
      return { id, status: 'pending' }
    })
  )
  api('DELETE', '/bottles/:id', 'bottles', async ({ ctx, params, query }) => {
    const pending = query.status === 'pending'
    const allowed = pending ? "status IN ('pending','preview_pending')" : "status='published'"
    const result = await rows(
      pool,
      `UPDATE doemet_bottles SET status=?,body='',media_id=NULL WHERE id=? AND user_id=? AND app_id=? AND ${allowed}`,
      [pending ? 'cancelled' : 'deleted', params.id, ctx.me, ctx.app]
    )
    if (!result.affectedRows) fail(409, 'ALREADY_HANDLED', '状态已变化')
    return { deleted: true }
  })
  for (const detail of [false, true]) {
    api('GET', detail ? '/bottles/:id' : '/bottles', 'bottles', async ({ ctx, params, query }) => {
      const mine = query.scope === 'mine'
      const items = await rows(
        pool,
        `SELECT b.id,b.user_id AS userId,u.displayName,b.topic,b.body,IF(b.paper='snow','winter',b.paper) AS paper,b.media_id AS mediaId,
        CASE b.status WHEN 'preview' THEN 'published' WHEN 'preview_pending' THEN 'pending' ELSE b.status END AS status,
        (b.status IN ('pending','preview_pending') AND b.created_at<NOW(3)-INTERVAL 24 HOUR) AS isDelayed,
        b.created_at AS createdAt FROM doemet_bottles b
        JOIN User u ON u.appId=b.app_id AND u.id=b.user_id WHERE b.app_id=? AND u.status='active' AND u.deleted_at IS NULL
        AND b.status NOT IN ('cancelled','deleted') AND IF(?,b.user_id=? AND b.status<>'preview',${visibleBottle})
        AND (? IS NULL OR b.id=?)
        AND NOT EXISTS (SELECT 1 FROM user_blocks k WHERE k.app_id=b.app_id AND ((k.blocker_id=? AND k.blocked_id=b.user_id) OR (k.blocker_id=b.user_id AND k.blocked_id=?)))
        ORDER BY b.created_at DESC LIMIT 100`,
        [ctx.app, mine, ctx.me, ctx.me, params.id ?? null, params.id ?? null, ctx.me, ctx.me]
      )
      if (detail && !items.length) fail(404, 'NOT_FOUND', '漂流瓶不可见')
      return detail ? items[0] : items
    })
  }
}
