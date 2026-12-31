import { communityAuthor, digest, fail, field, lockUsers, one, relationship, rows, transaction, uid } from './core.mjs'
import { visibleBottle } from './rules.mjs'
import sharp from 'sharp'

const postFields = `SELECT d.id,d.owner_id AS ownerId,u.displayName,d.title,d.description AS body,d.tags,u.avatarId,JSON_EXTRACT(u.attributes,'$.interestIds') AS interests,d.created_at AS createdAt,
  IF(d.attributes->>'$.curated'='true',1,0) AS curated,
  IF(u.attributes->>'$.handoff'='true' AND COALESCE(viewer.attributes->>'$.fixture','false')<>'true'
    AND (COALESCE(d.attributes->>'$.curated','false')<>'true' OR d.attributes->'$.previewFor' IS NOT NULL),1,0) AS profileOnly,
  d.like_count AS likes,d.favorite_count AS favorites,m.media_id AS mediaId`
const postSource = ` FROM discover_items d
  JOIN User u ON u.id=d.owner_id AND u.appId=d.app_id
  LEFT JOIN discover_media m ON m.app_id=d.app_id AND m.discover_item_id=d.id AND m.sort_order=0
  JOIN User viewer ON viewer.appId=d.app_id AND viewer.id=?
  WHERE d.app_id=? AND (JSON_EXTRACT(d.attributes,'$.fixture') IS NULL OR JSON_EXTRACT(viewer.attributes,'$.fixture')=true
    OR d.attributes->>'$.curated'='true') AND d.kind='moment' AND d.deleted_at IS NULL AND d.status='published'
  AND (JSON_EXTRACT(d.attributes,'$.previewFor') IS NULL OR d.attributes->>'$.previewFor'=viewer.id)
  AND u.status='active' AND u.deleted_at IS NULL AND NOT EXISTS
  (SELECT 1 FROM user_blocks b WHERE b.app_id=d.app_id AND ((b.blocker_id=? AND b.blocked_id=d.owner_id)
    OR (b.blocker_id=d.owner_id AND b.blocked_id=?)))`
const visiblePost = postFields + postSource
// 收藏总数包含其他用户。本人列表和编辑回执按当前账号单独确认收藏状态。
const ownPost = postFields + `,
  EXISTS(SELECT 1 FROM discover_favorites f WHERE f.app_id=d.app_id
    AND f.discover_item_id=d.id AND f.user_id=viewer.id) AS saved` + postSource + ' AND d.owner_id=viewer.id'

async function post(db, { app, me }, id, lock = false) {
  const row = await one(db, visiblePost + ' AND d.id=?' + (lock ? ' FOR UPDATE' : ''), [me, app, me, me, id])
  if (!row) fail(404, 'NOT_FOUND', '动态不可见')
  return row
}

// 找到账号所在时区进入下一天的第一分钟，兼容夏令时和非整点时区。
export function nextMomentDay(now, timeZone) {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: timeZone || 'UTC' })
  const today = date.format(now)
  let low = Math.floor(now / 60000)
  let high = low + 48 * 60
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2)
    if (date.format(middle * 60000) === today) low = middle
    else high = middle
  }
  return high * 60000
}

// 推荐和收藏按当前账号排除隐藏项，保留收藏记录和作者自己的动态。
const notHidden = `
  AND NOT EXISTS (SELECT 1 FROM doemet_actions a WHERE a.action_type='hide'
    AND a.app_id=d.app_id AND a.user_id=viewer.id AND a.ref_id=d.id)`

const recommendedPost = visiblePost + ' AND d.owner_id<>viewer.id' + notHidden

// 先推荐没有往来的作者。候选不足时再使用历史申请、待处理申请和已建立联系的作者。
const contactOrder = `CASE
  WHEN EXISTS (SELECT 1 FROM user_follows f JOIN user_follows back_edge
    ON back_edge.app_id=f.app_id AND back_edge.follower_id=f.following_id AND back_edge.following_id=f.follower_id
    WHERE f.app_id=d.app_id AND f.follower_id=viewer.id AND f.following_id=u.id)
    OR EXISTS (SELECT 1 FROM conversations c WHERE c.app_id=d.app_id AND c.deleted_at IS NULL
      AND c.external_id=CONCAT('direct:',LEAST(viewer.id,u.id),':',GREATEST(viewer.id,u.id))
      AND c.attributes->>'$.replyConnected'='true') THEN 3
  WHEN EXISTS (SELECT 1 FROM connection_requests r WHERE r.app_id=d.app_id
    AND r.pending_key=CONCAT(LEAST(viewer.id,u.id),':',GREATEST(viewer.id,u.id))
    AND r.status='pending' AND r.created_at>NOW(3)-INTERVAL 7 DAY) THEN 2
  WHEN EXISTS (SELECT 1 FROM connection_requests r WHERE r.app_id=d.app_id
    AND ((r.sender_id=viewer.id AND r.recipient_id=u.id) OR (r.sender_id=u.id AND r.recipient_id=viewer.id)))
    OR EXISTS (SELECT 1 FROM doemet_actions a WHERE a.app_id=d.app_id AND a.action_type='remove'
      AND a.user_id=viewer.id AND a.ref_id=u.id) THEN 1
  ELSE 0 END`

function dailyMoments(pool, { app, me }, advance) {
  return transaction(pool, async db => {
    // 同一账号在多设备上同时打开首页、点击下一条，都按同一份进度串行处理。
    const viewer = await one(db,
      "SELECT attributes FROM User WHERE appId=? AND id=? AND status='active' AND deleted_at IS NULL FOR UPDATE",
      [app, me])
    if (!viewer) return []
    const now = Date.now()
    const batch = await one(db,
      'SELECT moment_ids,resets_at,current_index FROM doemet_daily_moments WHERE app_id=? AND user_id=?',
      [app, me])
    const args = [me, app, me, me]
    let items
    let resetsAt = batch?.resets_at
    let index = 0
    if (!batch || resetsAt <= now) {
      resetsAt = nextMomentDay(now, viewer.attributes?.timeZone)
      // 同一优先级先各取一位作者的一条，再按兴趣和推荐日打散。
      const interests = JSON.stringify(viewer.attributes?.interestIds || [])
      items = await rows(db, recommendedPost + `
        ORDER BY ${contactOrder},
          ROW_NUMBER() OVER (PARTITION BY d.owner_id ORDER BY JSON_OVERLAPS(COALESCE(d.tags,JSON_ARRAY()),?) DESC,
            SHA2(CONCAT(viewer.id,?,d.id),256)),
          JSON_OVERLAPS(COALESCE(JSON_EXTRACT(u.attributes,'$.interestIds'),JSON_ARRAY()),?) DESC,
          JSON_OVERLAPS(COALESCE(d.tags,JSON_ARRAY()),?) DESC,
          SHA2(CONCAT(viewer.id,?,d.id),256) LIMIT 8`, [...args, interests, resetsAt, interests, interests, resetsAt])
      if (!items.length) return []
      const ids = JSON.stringify(items.map(item => item.id))
      await db.execute(
        `INSERT INTO doemet_daily_moments(app_id,user_id,resets_at,moment_ids) VALUES(?,?,?,?)
         ON DUPLICATE KEY UPDATE resets_at=?,moment_ids=?,current_index=0`,
        [app, me, resetsAt, ids, resetsAt, ids])
    } else {
      // 只读取当前位置及以后的动态，重新核验隐藏、拉黑和下架状态。
      const ids = batch.moment_ids
      index = batch.current_index
      if (index >= ids.length) return []
      const remaining = ids.slice(index)
      const placeholders = remaining.map(() => '?').join(',')
      // 保留当前卡与已跳过的位置。只把未看的熟人后移，其他同类卡片维持原顺序。
      items = await rows(db, recommendedPost + ` AND d.id IN (${placeholders})
        ORDER BY (d.id=?) DESC, ${contactOrder}, FIELD(d.id,${placeholders})`,
        [...args, ...remaining, remaining[0], ...remaining])
      if (items.length !== remaining.length || items.some((item, i) => item.id !== remaining[i])) {
        const kept = ids.slice(0, index).concat(items.map(item => item.id))
        await db.execute('UPDATE doemet_daily_moments SET moment_ids=? WHERE app_id=? AND user_id=?',
          [JSON.stringify(kept), app, me])
      }
      // 旧页面、超时重试和重复点击只同步进度。最后一条始终保留在原位。
      if (advance && advance.resetsAt === resetsAt && advance.currentId === ids[index] &&
          items[0]?.id === advance.currentId && items.length > 1) {
        items.shift()
        index++
        await db.execute('UPDATE doemet_daily_moments SET current_index=? WHERE app_id=? AND user_id=?', [index, app, me])
      }
    }
    return items.map((item, offset) => ({
      ...item, dailyPosition: index + offset + 1, dailyTotal: index + items.length, resetsAt, serverNow: now
    }))
  })
}

export function resourceRoutes(api, pool) {
  // 每次先核验当前账号的访问权限。只缓存小尺寸的派生文件，不缓存可见性或原件。
  const previews = new Map()
  const generating = new Map()
  async function readImage(app, image, size) {
    const blob = await one(pool, 'SELECT data FROM MediaBlob WHERE appId=? AND hash=?', [app, image.hash])
    if (!blob?.data) fail(404, 'NOT_FOUND', '文件不可用')
    const original = { data: blob.data, mime: image.mime }
    if (!size || blob.data.length < 1024) return original
    try {
      const source = sharp(blob.data, { limitInputPixels: 50000000 })
      const { width, height } = await source.metadata()
      if (Math.max(width, height) <= size && blob.data.length < 96 * 1024) return original
      const data = await source.autoOrient()
        .resize(size, size, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: size === 240 ? 85 : 88, effort: 3 })
        .toBuffer()
      if (data.length < blob.data.length) return { data, mime: 'image/webp' }
    } catch {
      // 老文件即使不支持缩放，也应保留原有的读取方式。
    }
    return original
  }

  function preview(app, image, size) {
    const key = [app, image.hash, size].join(':')
    if (previews.has(key)) return previews.get(key)
    if (generating.has(key)) return generating.get(key)
    const request = readImage(app, image, size).then(result => {
      if (result.data.length <= 192 * 1024) {
        if (previews.size >= 96) previews.delete(previews.keys().next().value)
        previews.set(key, result)
      }
      return result
    }).finally(() => generating.delete(key))
    generating.set(key, request)
    return request
  }

  // 回执丢失时只允许上传者找回本次封面。建房仍须按原规则校验图片归属。
  async function liveCover(db, ctx, requestId) {
    if (ctx.publicId !== '83293368' || typeof requestId !== 'string' ||
        !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(requestId)) {
      fail(422, 'VALIDATION_ERROR', '封面请求编号无效')
    }
    return one(db, `SELECT id,hash,mime,size FROM Media WHERE appId=? AND ownerId=?
      AND attributes->>'$.liveCoverRequest'=? AND status='active' AND deletedAt IS NULL`,
      [ctx.app, ctx.me, requestId])
  }
  api('GET', '/media/live-cover/:requestId', 'media', async ({ ctx, params }) => {
    const cover = await liveCover(pool, ctx, params.requestId)
    return { id: cover?.id ?? null }
  })

  api('POST', '/media/upload', 'media', async (req, reply) => {
    if (!req.isMultipart()) fail(415, 'FILE_REQUIRED', '请上传图片')
    const file = await req.file()
    if (!file || file.fieldname !== 'file') fail(422, 'FILE_REQUIRED', '缺少 file 字段')
    const data = await file.toBuffer()
    const mime = file.mimetype
    const signature = data.subarray(0, 12).toString('hex')
    const valid =
      (mime === 'image/jpeg' &&
        signature.startsWith('ffd8ff') &&
        data.subarray(-2).toString('hex') === 'ffd9') ||
      (mime === 'image/png' &&
        signature.startsWith('89504e470d0a1a0a') &&
        data.subarray(-8).toString('hex') === '49454e44ae426082') ||
      (mime === 'image/webp' && signature.startsWith('52494646') && signature.endsWith('57454250'))
    if (!valid || data.length < 24) fail(415, 'INVALID_IMAGE', '支持 JPEG、PNG 和 WebP 图片')
    const { app, me } = req.ctx
    const hash = digest(data)
    const id = uid()
    const coverRequest = req.query.liveCoverId
    return transaction(pool, async (db) => {
      await lockUsers(db, app, [me])
      const attributes = {}
      if (coverRequest !== undefined) {
        // 同一用户的并发重试在行锁内串行处理，禁止一个编号绑定两张图。
        const previous = await liveCover(db, req.ctx, coverRequest)
        if (previous) {
          if (previous.hash !== hash || previous.mime !== mime) fail(409, 'REQUEST_REUSED', '封面已更改')
          reply.code(201)
          return { id: previous.id, mime, size: previous.size }
        }
        attributes.liveCoverRequest = coverRequest
      }
      await db.execute(
        'INSERT INTO MediaBlob(appId,hash,data) VALUES (?,?,?) ON DUPLICATE KEY UPDATE hash=hash',
        [app, hash, data]
      )
      await db.execute(
        'INSERT INTO Media(id,appId,ownerId,hash,mime,size,attributes) VALUES (?,?,?,?,?,?,?)',
        [id, app, me, hash, mime, data.length, JSON.stringify(attributes)]
      )
      reply.code(201)
      return { id, mime, size: data.length }
    })
  })
  for (const content of [false, true]) {
    api('GET', content ? '/media/:id/content' : '/media/:id', 'media', async ({ ctx, params, query }, reply) => {
      const { app, me } = ctx
      const image = await one(
        pool,
        `SELECT m.id,m.ownerId,m.mime,m.size,m.hash,u.attributes->>'$.handoff' AS imported FROM Media m JOIN User u ON u.appId=m.appId AND u.id=m.ownerId
        WHERE m.appId=? AND m.id=? AND m.status='active' AND m.deletedAt IS NULL AND u.status='active' AND u.deleted_at IS NULL
        `,
        [app, params.id]
      )
      if (!image) fail(404, 'NOT_FOUND', '图片不可见')
      if (image.ownerId !== me) {
        if ((await relationship(pool, app, me, image.ownerId)) === 'blocked')
          fail(404, 'NOT_FOUND', '图片不可见')
        const avatar = await one(pool, 'SELECT id FROM User WHERE appId=? AND id=? AND avatarId=?', [
          app,
          image.ownerId,
          image.id
        ])
        const moment = await one(pool, visiblePost + ' AND m.media_id=?', [me, app, me, me, image.id])
        let privateOrPublic = false
        if (ctx.publicId === '83293368') {
          privateOrPublic = await one(
            pool,
            `SELECT id FROM doemet_letters WHERE app_id=? AND recipient_id=? AND media_id=? AND status='arrived'
            UNION ALL SELECT b.id FROM doemet_bottles b WHERE b.app_id=? AND b.media_id=? AND ${visibleBottle}
            UNION ALL SELECT l.id FROM doemet_live_chat c JOIN doemet_live l ON l.id=c.room_id
            WHERE c.app_id=? AND c.cover_id=? AND l.ended_at IS NULL
            AND (c.offline_until IS NULL OR c.offline_until > NOW(3))
            AND (c.sample_for IS NULL OR c.sample_for=? OR c.public_since IS NOT NULL)
            AND NOT EXISTS (SELECT 1 FROM doemet_live_members m WHERE m.room_id=l.id AND m.user_id=? AND m.banned=1)
            LIMIT 1`,
            [app, me, image.id, app, image.id, me, app, image.id, me, me]
          )
        }
        if (image.imported && !privateOrPublic) {
          const original = await one(pool, "SELECT id FROM User WHERE appId=? AND id=? AND attributes->>'$.fixture'='true'", [app, me])
          if (!original && !moment?.curated && !(avatar && await communityAuthor(pool, app, image.ownerId, me)))
            fail(404, 'NOT_FOUND', '图片不可见')
        }
        if (!avatar && !moment && !privateOrPublic) fail(404, 'NOT_FOUND', '图片不可见')
      }
      if (!content) return { id: image.id, mime: image.mime, size: image.size }
      let size = 0
      if (query.size === 'thumb') size = 240
      if (query.size === 'card') size = 960
      const file = size ? await preview(app, image, size) : await readImage(app, image)
      reply.type(file.mime)
      return file.data
    })
  }

  api('GET', '/discover', 'feeds', async ({ ctx, query }) => {
    const args = [ctx.me, ctx.app, ctx.me, ctx.me]
    let filter = ''
    if (query.scope === 'mine') {
      const items = await rows(pool, ownPost + ' ORDER BY d.created_at DESC,d.id DESC LIMIT 100', args)
      for (const item of items) item.saved = Boolean(item.saved)
      return items
    } else if (query.scope === 'saved') {
      filter =
        ' AND EXISTS (SELECT 1 FROM discover_favorites f WHERE f.app_id=d.app_id AND f.discover_item_id=d.id AND f.user_id=?)'
      args.push(ctx.me)
      if (ctx.publicId === '83293368') filter += notHidden
    } else if (query.scope && query.scope !== 'all') fail(422, 'INVALID_SCOPE', '无效动态分栏')
    if (ctx.publicId === '83293368' && (!query.scope || query.scope === 'all')) return dailyMoments(pool, ctx)
    return rows(pool, visiblePost + filter + ' ORDER BY d.created_at DESC,d.id DESC LIMIT 100', args)
  })
  api('POST', '/discover/next', 'feeds', ({ ctx, body }) => {
    if (ctx.publicId !== '83293368') fail(404, 'NOT_FOUND', '不可用')
    if (!Number.isSafeInteger(body?.resetsAt)) fail(422, 'VALIDATION_ERROR', '缺少推荐批次')
    return dailyMoments(pool, ctx, { currentId: field(body.currentId, 36), resetsAt: body.resetsAt })
  })
  api('GET', '/discover/:id', 'feeds', ({ ctx, params }) => post(pool, ctx, params.id))
  api('POST', '/discover', 'feeds', ({ ctx, body }, reply) =>
    transaction(pool, async (db) => {
      if (ctx.rules.feeds !== 'on') fail(403, 'PUBLISH_DISABLED', '发布功能已关闭')
      const { app, me } = ctx
      const title = field(body.title, 160, false)
      const text = field(body.body, 1500)
      const request = me + ':' + field(body.requestId, 128)
      const media = field(body.mediaId, 36, false) || null
      const tags = body.tags ?? []
      if (!Array.isArray(tags) || tags.length > 10) fail(422, 'INVALID_TAGS', '最多选择 10 个标签')
      const cleanTags = tags.map((value) => field(value, 40))
      await lockUsers(db, app, [me])
      if (
        media &&
        !(await one(
          db,
          "SELECT id FROM Media WHERE appId=? AND ownerId=? AND id=? AND status='active' AND deletedAt IS NULL",
          [app, me, media]
        ))
      )
        fail(422, 'INVALID_MEDIA', '图片不可用')
      const old = await one(
        db,
        'SELECT id FROM discover_items WHERE app_id=? AND owner_id=? AND external_id=?',
        [app, me, request]
      )
      if (old) {
        const item = await post(db, ctx, old.id)
        if (
          item.body !== text ||
          item.mediaId !== media ||
          item.title !== title ||
          JSON.stringify(item.tags) !== JSON.stringify(cleanTags)
        )
          fail(409, 'REQUEST_REUSED', '请求编号已使用')
        return item
      }
      const id = uid()
      await db.execute(
        `INSERT INTO discover_items(id,app_id,external_id,owner_id,kind,title,description,tags,attributes,published_at,updated_at)
      VALUES (?,?,?,?,'moment',?,?,?,JSON_OBJECT(),NOW(3),NOW(3))`,
        [id, app, request, me, title, text, JSON.stringify(cleanTags)]
      )
      if (media)
        await db.execute('INSERT INTO discover_media(id,app_id,discover_item_id,media_id) VALUES (?,?,?,?)', [
          uid(),
          app,
          id,
          media
        ])
      reply.code(201)
      return post(db, ctx, id)
    })
  )
  api('PUT', '/discover/:id', 'feeds', ({ ctx, params, body }) =>
    transaction(pool, async db => {
      if (ctx.publicId !== '83293368') fail(404, 'NOT_FOUND', '不可用')
      if (ctx.rules.feeds !== 'on') fail(403, 'PUBLISH_DISABLED', '发布功能已关闭')
      const { app, me } = ctx
      const text = field(body.body, 1500)
      await lockUsers(db, app, [me])
      const item = await one(db, ownPost + `
        AND d.id=? AND COALESCE(d.attributes->>'$.editable','true')<>'false' FOR UPDATE`,
        [me, app, me, me, params.id])
      if (!item) fail(404, 'NOT_FOUND', '动态不可编辑')

      // 未选新图时保留原附件。早期纯文字动态也可以只修改正文。
      let mediaId = field(body.mediaId, 36, false) || item.mediaId
      if (mediaId) {
        const image = await one(db, `SELECT id FROM Media WHERE appId=? AND ownerId=? AND id=?
          AND status='active' AND deletedAt IS NULL
          AND mime IN ('image/jpeg','image/png','image/webp','image/avif') FOR UPDATE`, [app, me, mediaId])
        if (!image) fail(422, 'INVALID_MEDIA', '图片不可用')
        mediaId = image.id
      }
      if (mediaId !== item.mediaId) {
        if (item.mediaId) {
          const [result] = await db.execute(`UPDATE discover_media SET media_id=?
            WHERE app_id=? AND discover_item_id=? AND sort_order=0 AND media_id=?`,
            [mediaId, app, item.id, item.mediaId])
          if (result.affectedRows !== 1) fail(409, 'CONFLICT', '动态图片已变更')
        } else {
          await db.execute('INSERT INTO discover_media(id,app_id,discover_item_id,media_id) VALUES (?,?,?,?)',
            [uid(), app, item.id, mediaId])
        }
      }
      // 旧版优先显示标题，超过标题列容量时让客户端直接读取完整正文。
      let title = ''
      if (item.title && Array.from(text).length <= 255) title = text
      if (item.body !== text || item.title !== title || item.mediaId !== mediaId) {
        await db.execute(`UPDATE discover_items SET title=?,description=?,updated_at=NOW(3)
          WHERE app_id=? AND owner_id=? AND id=? AND kind='moment' AND status='published' AND deleted_at IS NULL`,
          [title, text, app, me, item.id])
      }
      return { ...item, title, body: text, mediaId, saved: Boolean(item.saved) }
    })
  )
  api('PUT', '/discover/:id/hide', 'feeds', async ({ ctx, params }) => {
    const item = await post(pool, ctx, params.id)
    await pool.execute(
      "INSERT IGNORE INTO doemet_actions(app_id,user_id,action_type,ref_id,target_id) VALUES (?,?,'hide',?,?)",
      [ctx.app, ctx.me, item.id, item.id]
    )
    return { hidden: true }
  })
  api('DELETE', '/discover/:id', 'feeds', async ({ ctx, params }) => {
    const result = await rows(
      pool,
      "UPDATE discover_items SET deleted_at=NOW(3),updated_at=NOW(3) WHERE app_id=? AND id=? AND owner_id=? AND kind='moment' AND deleted_at IS NULL",
      [ctx.app, params.id, ctx.me]
    )
    if (!result.affectedRows) fail(404, 'NOT_FOUND', '动态不可见')
    return { deleted: true }
  })
  for (const action of ['like', 'favorite']) {
    for (const method of ['PUT', 'DELETE']) {
      api(method, '/discover/:id/' + action, 'feeds', ({ ctx, params }) =>
        transaction(pool, async (db) => {
          const item = await post(db, ctx, params.id, true)
          const args = [ctx.app, item.id, ctx.me]
          const table = 'discover_' + action + 's'
          if (method === 'PUT')
            await db.execute(
              'INSERT INTO ' +
                table +
                '(id,app_id,discover_item_id,user_id) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE id=id',
              [uid(), ...args]
            )
          else
            await db.execute(
              'DELETE FROM ' + table + ' WHERE app_id=? AND discover_item_id=? AND user_id=?',
              args
            )
          await db.execute(
            `UPDATE discover_items SET ${action}_count=(SELECT COUNT(*) FROM ${table} WHERE app_id=? AND discover_item_id=?)
          WHERE app_id=? AND id=?`,
            [ctx.app, item.id, ctx.app, item.id]
          )
          return { active: method === 'PUT' }
        })
      )
    }
  }
  api('GET', '/reports', 'moderation', ({ ctx }) =>
    rows(
      pool,
      "SELECT id,targetType,targetId,reason,status,createdAt FROM Ticket WHERE appId=? AND reporterId=? AND kind='report' ORDER BY createdAt DESC LIMIT 100",
      [ctx.app, ctx.me]
    )
  )
  api('POST', '/reports', 'moderation', async ({ ctx, body }, reply) => {
    const { app, me } = ctx
    const type = field(body.targetType, 32)
    const target = field(body.targetId, 36)
    let found
    if (type === 'user')
      found = await one(pool, 'SELECT id FROM User WHERE appId=? AND id=? AND deleted_at IS NULL', [
        app,
        target
      ])
    if (type === 'moment') found = await post(pool, ctx, target)
    if (type === 'message')
      found = await one(
        pool,
        `SELECT d.id FROM direct_messages d JOIN conversation_members m ON d.app_id=m.app_id AND d.conversation_id=m.conversation_id
      WHERE d.app_id=? AND d.id=? AND m.user_id=? AND d.deleted_at IS NULL`,
        [app, target, me]
      )
    if (type === 'bottle')
      found = await one(pool,
        `SELECT b.id FROM doemet_bottles b WHERE b.app_id=? AND b.id=? AND ${visibleBottle}`,
        [app, target, me]
      )
    if (type === 'letter')
      found = await one(
        pool,
        "SELECT id FROM doemet_letters WHERE app_id=? AND id=? AND recipient_id=? AND status='arrived'",
        [app, target, me]
      )
    if (type === 'plaza')
      found = await one(pool, 'SELECT id FROM doemet_plaza WHERE app_id=? AND id=? AND hidden_at IS NULL', [
        app,
        target
      ])
    if (type === 'live')
      found = await one(pool, 'SELECT id FROM doemet_live WHERE app_id=? AND id=?', [app, target])
    if (!found) fail(404, 'NOT_FOUND', '举报对象不可用')
    const id = uid()
    await pool.execute(
      `INSERT INTO Ticket(id,appId,kind,reporterId,targetType,targetId,reason,detail,updatedAt)
      VALUES (?,?,'report',?,?,?,?,?,NOW(3))`,
      [id, app, me, type, target, field(body.reason, 150), field(body.detail, 1500, false)]
    )
    reply.code(201)
    return { id, status: 'pending' }
  })
}

export function replyRoutes(api, pool) {
  api('GET', '/replies', 'feeds', ({ ctx }) =>
    rows(
      pool,
      `SELECT id,item_id AS itemId,sender_id AS senderId,recipient_id AS recipientId,body,status,
    conversation_id AS conversationId,created_at AS createdAt FROM doemet_replies WHERE app_id=? AND (sender_id=? OR recipient_id=?)
    AND status='pending' ORDER BY created_at DESC LIMIT 100`,
      [ctx.app, ctx.me, ctx.me]
    )
  )
  api('POST', '/discover/:id/reply', 'feeds', ({ ctx, params, body }, reply) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      const item = await post(db, ctx, params.id)
      const peer = item.ownerId
      // 公开选集只开放好友申请，不能通过旧版动态回复接口绕过申请。
      const restricted = await one(db, `SELECT u.id FROM User u JOIN User viewer ON viewer.appId=u.appId
        WHERE u.appId=? AND u.id=? AND viewer.id=? AND u.attributes->>'$.handoff'='true'
          AND COALESCE(viewer.attributes->>'$.fixture','false')<>'true'`, [app, peer, me])
      if (restricted) fail(404, 'NOT_FOUND', '仅可发起好友申请')
      if (peer === me) fail(422, 'SELF_REPLY', '不能给自己发联系请求')
      await lockUsers(db, app, [me, peer])
      await post(db, ctx, params.id, true)
      const request = field(body.requestId, 128)
      const text = field(body.body, 500)
      const old = await one(
        db,
        'SELECT id,item_id,body,status FROM doemet_replies WHERE app_id=? AND sender_id=? AND request_id=?',
        [app, me, request]
      )
      if (old) {
        if (old.item_id !== item.id || old.body !== text) fail(409, 'REQUEST_REUSED', '请求编号已使用')
        return { id: old.id, status: old.status }
      }
      if (['friends', 'connected', 'blocked'].includes(await relationship(db, app, me, peer)))
        fail(409, 'CONTACT_UNAVAILABLE', '当前不能发送新的联系请求')
      const id = uid()
      await db.execute(
        'INSERT INTO doemet_replies(id,app_id,item_id,sender_id,recipient_id,pending_key,request_id,body) VALUES (?,?,?,?,?,?,?,?)',
        [id, app, item.id, me, peer, [me, peer].sort().join(':'), request, text]
      )
      reply.code(201)
      return { id, status: 'pending' }
    })
  )
  for (const action of ['answer', 'decline']) {
    api('POST', '/replies/:id/' + action, 'feeds', ({ ctx, params, body }) =>
      transaction(pool, async (db) => {
        const { app, me } = ctx
        const sql = 'SELECT * FROM doemet_replies WHERE app_id=? AND id=? AND recipient_id=?'
        const args = [app, params.id, me]
        const original = await one(db, sql, args)
        if (!original) fail(404, 'NOT_FOUND', '联系请求不可用')
        const peer = original.sender_id
        await lockUsers(db, app, [me, peer])
        const current = await one(db, sql + ' FOR UPDATE', args)
        if ((await relationship(db, app, me, peer)) === 'blocked') fail(403, 'CONTACT_DENIED', '无法联系')
        const status = action === 'answer' ? 'answered' : 'declined'
        if (current.status === status) return { status, conversationId: current.conversation_id }
        if (current.status !== 'pending') fail(409, 'ALREADY_HANDLED', '请求已处理')
        let chatId = null
        if (action === 'answer') {
          const text = field(body.body, 500)
          const key = 'direct:' + current.pending_key
          const existing = await one(
            db,
            'SELECT id FROM conversations WHERE app_id=? AND external_id=? FOR UPDATE',
            [app, key]
          )
          chatId = existing?.id || uid()
          if (!existing) {
            await db.execute(
              'INSERT INTO conversations(id,app_id,external_id,attributes,updated_at) VALUES (?,?,?,JSON_OBJECT(),NOW(3))',
              [chatId, app, key]
            )
            for (const user of [me, peer])
              await db.execute(
                'INSERT INTO conversation_members(id,app_id,conversation_id,user_id) VALUES (?,?,?,?)',
                [uid(), app, chatId, user]
              )
          }
          // 两条文字和联系权限共同提交，单纯点击或关注不会解锁私聊。
          await db.execute(
            `INSERT INTO direct_messages(id,app_id,conversation_id,sender_id,body,sent_at,attributes) VALUES
          (?,?,?,?,?,?,JSON_OBJECT('type','reply')),(?,?,?,?,?,NOW(3),JSON_OBJECT('type','text'))`,
            [uid(), app, chatId, peer, current.body, current.created_at, uid(), app, chatId, me, text]
          )
          await db.execute(
            `UPDATE conversations SET attributes=JSON_SET(attributes,'$.replyConnected',true),
          last_message_at=NOW(3),updated_at=NOW(3) WHERE app_id=? AND id=?`,
            [app, chatId]
          )
        }
        await db.execute(
          'UPDATE doemet_replies SET status=?,pending_key=NULL,conversation_id=? WHERE app_id=? AND id=?',
          [status, chatId, app, current.id]
        )
        return { status, conversationId: chatId }
      })
    )
  }
}
