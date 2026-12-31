import assert from 'node:assert/strict'
import sharp from 'sharp'
import { generateKeyPairSync, sign } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import mysql from 'mysql2/promise'
import { WebSocket } from 'ws'
import { once } from 'node:events'
import { digest, root, one, uid, token, socketPath, transaction } from '../src/core.mjs'
import { arrival, deliver } from '../src/letters.mjs'
import { nextMomentDay } from '../src/resources.mjs'
import { buildServer } from '../src/server.mjs'
import { startMysql } from '../scripts/mysql.mjs'
import { seedDoemet, mainId } from '../scripts/fixtures.mjs'
import { fillConnectionAvatars } from '../scripts/connection-avatars.mjs'
import { fillPresetProfiles, presetProfiles } from '../scripts/preset-profiles.mjs'
import { importPlazaHistory, plazaHistory } from '../scripts/world-plaza.mjs'
import { generateKeyPair, SignJWT } from 'jose'
import { appleAuthorization } from '../src/apple.mjs'
import { products } from '../scripts/app-config.mjs'
import { enableWallet } from '../scripts/enable-wallet.mjs'

// 每轮只操作新建的随机库，独立凭据不会写进开发库或手册的验收库。
export async function checkDoemet() {
  const db = await startMysql()
  const name = 'check_' + uid().slice(0, 8)
  const password = token()
  const env = { ADMIN_EMAIL: 'local@example.test', ADMIN_PASSWORD: token(), APP_KEY: token() }
  let created = false
  let accountCreated = false
  let server
  let pool
  try {
    await db.query('CREATE DATABASE ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci', [name])
    created = true
    await db.query('USE ??', [name])
    const folder = resolve(root, 'prisma/migrations')
    for (const dir of readdirSync(folder)
      .filter((s) => /^\d+_/.test(s))
      .sort()) {
      await db.query(readFileSync(resolve(folder, dir, 'migration.sql'), 'utf8'))
    }
    await db.query(readFileSync(resolve(root, 'scripts/doemet.sql'), 'utf8'))
    await seedDoemet(db, env)
    await db.query("CREATE USER ?@'localhost' IDENTIFIED BY ?", [name, password])
    accountCreated = true
    await db.query("GRANT SELECT,INSERT,UPDATE,DELETE ON ??.* TO ?@'localhost'", [name, name])
    const connection = {
      user: name,
      password,
      database: name,
      socketPath,
      timezone: 'Z',
      connectionLimit: 5
    }
    const keys = await generateKeyPair('RS256')
    const apple = appleAuthorization('doemet.local.test', keys.publicKey)
    async function launch() {
      if (server) await server.close()
      server = null
      pool = mysql.createPool(connection)
      server = await buildServer(false, pool, apple)
      const base = await server.listen({ host: '127.0.0.1', port: 0 })
      return { base, db: pool }
    }
    const { base } = await launch()
    await scenario(base, env, pool, keys.privateKey, launch)
  } finally {
    if (server) await server.close()
    else if (pool) await pool.end()
    if (accountCreated) await db.query("DROP USER ?@'localhost'", [name])
    if (created) await db.query('DROP DATABASE ??', [name])
    await db.end()
  }
}

async function scenario(base, env, db, signingKey, launch) {
  let requests = 0
  const headers = { 'X-App-Id': mainId, 'X-App-Key': env.APP_KEY }
  async function api(user, method, path, body, status = 200, appHeaders = headers, expectedError) {
    const auth = { ...appHeaders }
    if (user) auth.Authorization = 'Bearer ' + user.accessToken
    let data = body
    if (body !== undefined && !(body instanceof FormData)) {
      auth['content-type'] = 'application/json'
      data = JSON.stringify(body)
    }
    const response = await fetch(base + '/api/v2/' + path, {
      method,
      headers: auth,
      body: data,
      signal: AbortSignal.timeout(5000)
    })
    requests++
    if (/^(image|audio)\//.test(response.headers.get('content-type'))) {
      assert.equal(response.status, status)
      return Buffer.from(await response.arrayBuffer())
    }
    const payload = await response.json()
    assert.ok(
      [status].flat().includes(response.status),
      method + ' ' + path + ' 期望 ' + status + ' 实际 ' + response.status + ' ' + (payload.error?.code || '')
    )
    if (expectedError) assert.equal(payload.error?.code, expectedError)
    if (path.startsWith('auth/ios/')) assert.equal(response.headers.get('x-ratelimit-limit'), '20')
    if (appHeaders !== headers || path.startsWith('auth/ios/')) {
      // 即使回归失败也不在断言输出中打印应用密钥或完整响应。
      const json = JSON.stringify(payload)
      assert.ok(!json.includes(env.APP_KEY) && !/"(appKey|keyHash|privateKey)"\s*:/i.test(json))
      if (appHeaders['X-Doemet-Client-Token']) assert.ok(!json.includes(appHeaders['X-Doemet-Client-Token']))
    }
    return payload.data
  }
  const get = (user, path, status) => api(user, 'GET', path, undefined, status)
  const send = (user, path, body = {}, status) => api(user, 'POST', path, body, status)
  const account = readFileSync(resolve(root, '../AGENTS.md'), 'utf8')
  const email = account.match(/固定测试账号：\*\*\s*([^\s]+)/)[1]
  const password = account.match(/固定测试初始密码：\*\*\s*([0-9]+)/)[1]
  assert.equal((await get(null, 'bootstrap')).publicId, mainId)
  await send(null, 'auth/login', { email: 'missing@example.test', password: token() }, 401)
  await send(null, 'auth/login', { email, password: token() }, 401)
  const a = await send(null, 'auth/login', { email, password })
  const grant = await send(a, 'realtime/ticket', { deviceId: 'test' })
  const open = () =>
    new WebSocket(base.replace('http:', 'ws:') + grant.path, 'rt.' + grant.ticket, { handshakeTimeout: 3000 })
  const socket = open()
  const [payload] = await once(socket, 'message', { signal: AbortSignal.timeout(4000) })
  const event = JSON.parse(payload)
  assert.equal(event.data.direct, 2)
  socket.send(JSON.stringify({ type: 'ack', eventId: event.eventId }))
  const replay = open()
  const [failure] = await once(replay, 'error', { signal: AbortSignal.timeout(4000) })
  assert.match(failure.message, /401/)
  socket.close()
  const friends = await get(a, 'users/me/friends')
  assert.deepEqual(friends.map((x) => x.displayName).sort(), ['Liam Carter', 'Nora Ellis'])
  assert.deepEqual(await transaction(db, conn => fillConnectionAvatars(conn, { apply: true })), [])
  for (const person of friends) {
    assert.ok(person.avatarId)
    const path = 'media/' + person.avatarId + '/content'
    const full = await get(a, path)
    if (person.displayName === 'Liam Carter') {
      assert.deepEqual(full, readFileSync(resolve(root, 'scripts/connection-avatars/portrait-liam-carter.webp')))
    }
    const small = await get(a, path + '?size=thumb')
    const metadata = await sharp(small).metadata()
    assert.ok(small.length < full.length && Math.max(metadata.width, metadata.height) === 240)
    assert.deepEqual(await get(a, path), full)
  }
  assert.equal((await get(a, 'users/me/requests')).length, 2)
  assert.equal((await get(a, 'conversations')).length, 2)
  const catalog = await get(a, 'wallet/products')
  assert.equal(catalog.length, 7)
  assert.deepEqual(catalog.map(p => [p.productId, Number(p.grantAmount), p.price]), products)
  assert.ok(catalog.every(p => p.priceCurrency === 'USD' && p.grantCurrency === 'COIN'))
  await send(a, 'wallet/apple/purchases', {}, 422)
  assert.equal(Number((await get(a, 'wallet')).balance), 0)
  const peerAccount = { email: 'peer@example.test', password: token() }
  const b = await registerIOSPeer(api, headers, peerAccount)
  const onboarded = await send(b, 'onboarding/complete', {
    revision: 0,
    timeZone: 'Asia/Riyadh',
    cityId: 'dubai'
  })
  assert.ok(onboarded.onboardingCompletedAt)
  assert.ok(!onboarded.bio && !onboarded.attributes.interestIds?.length)
  const id = b.user.id
  const own = await get(a, 'users/me')
  assert.equal(a.user.canRequestDeletion, true)
  assert.equal(own.canRequestDeletion, true)
  assert.equal((await get(b, 'users/me')).canRequestDeletion, true)
  assert.doesNotMatch(
    JSON.stringify([own, friends, a.user]),
    /"(fixture|handoff|sample_for)"\s*:|Local test profile/i
  )
  const onboardingConfig = await get(a, 'onboarding/config')
  assert.ok(onboardingConfig.interests.books)
  assert.equal(onboardingConfig.minDiscoveryInterests, 0)
  assert.ok((await get(a, 'letters/papers')).topics.length)
  const draft = {
    id: uid(),
    requestId: uid(),
    carrier: 'letter',
    recipientId: id,
    body: 'Draft',
    paper: 'classic'
  }
  await api(a, 'PUT', 'drafts', draft)
  await api(a, 'PUT', 'drafts', draft)
  await api(b, 'DELETE', 'drafts/' + draft.requestId)
  assert.deepEqual(await get(b, 'drafts'), [])
  assert.equal((await get(a, 'drafts')).length, 1)
  const edit = { ...draft, previousId: draft.requestId, requestId: uid(), body: 'Edit' }
  await api(a, 'PUT', 'drafts', edit)
  await api(a, 'PUT', 'drafts', { ...edit, requestId: uid(), body: 'Offline' })
  const savedDrafts = await get(a, 'drafts')
  assert.deepEqual(savedDrafts.map((item) => item.body).sort(), ['Edit', 'Offline'])
  assert.notEqual(savedDrafts[0].id, savedDrafts[1].id)
  for (const item of savedDrafts) await api(a, 'DELETE', 'drafts/' + item.requestId)
  assert.deepEqual(await get(a, 'drafts'), [])
  const moment = await send(b, 'discover', { requestId: uid(), body: 'Hello!' }, 201)
  const other = await send(b, 'discover', { requestId: uid(), body: 'Second' }, 201)
  await api(a, 'PUT', 'discover/' + moment.id + '/like', {})
  await api(a, 'PUT', 'discover/' + moment.id + '/like', {})
  assert.equal((await get(a, 'discover/' + moment.id)).likes, 1)
  await api(a, 'PUT', 'discover/' + moment.id + '/favorite', {})
  assert.equal((await get(a, 'discover?scope=saved'))[0].id, moment.id)
  assert.equal((await get(a, 'discover?scope=mine')).length, 0)
  assert.equal((await get(b, 'discover?scope=mine')).length, 2)
  await api(a, 'DELETE', 'discover/' + moment.id + '/favorite')
  assert.equal((await get(a, 'discover?scope=saved')).length, 0)
  await send(a, 'conversations', { userId: id }, 403)
  const first = await send(
    a,
    'discover/' + moment.id + '/reply',
    { body: 'Hello there', requestId: uid() },
    201
  )
  await send(a, 'discover/' + other.id + '/reply', { body: 'Again', requestId: uid() }, 409)
  await send(a, 'replies/' + first.id + '/answer', { body: 'self' }, 404)
  await send(b, 'replies/' + first.id + '/decline')
  await send(a, 'conversations', { userId: id }, 403)
  const second = await send(a, 'discover/' + other.id + '/reply', { body: 'Hey', requestId: uid() }, 201)
  await send(b, 'replies/' + second.id + '/answer', { body: '' }, 422)
  const response = await send(b, 'replies/' + second.id + '/answer', { body: 'Hi' })
  const chat = await send(a, 'conversations', { userId: id })
  assert.equal(chat.id, response.conversationId)
  assert.equal((await get(b, 'conversations/' + chat.id + '/messages')).length, 2)
  await send(a, 'reports', { targetType: 'moment', targetId: moment.id, reason: 'test' }, 201)
  // 只有作者能删除。删除后本人列表、详情及其他用户的收藏都应立即隐藏该条动态。
  const newPost = { requestId: uid(), body: '清晨的海面 🌊 صباح الخير' }
  const temporaryMoment = await send(b, 'discover', newPost, 201)
  const momentPath = 'discover/' + temporaryMoment.id
  assert.equal(temporaryMoment.body, newPost.body)
  assert.equal((await get(b, momentPath)).body, newPost.body)
  assert.equal((await get(b, 'discover?scope=mine')).find(item => item.id === temporaryMoment.id)?.body, newPost.body)
  assert.equal((await send(b, 'discover', newPost)).id, temporaryMoment.id)
  await send(b, 'discover', { ...newPost, body: 'Edited caption' }, 409)
  await api(a, 'PUT', momentPath + '/favorite', {})
  await api(a, 'DELETE', momentPath, undefined, 404)
  assert.equal((await get(b, momentPath)).ownerId, b.user.id)
  const editedText = await api(b, 'PUT', momentPath, { body: '修改旧纯文字动态', mediaId: null })
  assert.equal(editedText.mediaId, null)
  assert.equal(editedText.title, '')
  assert.equal(editedText.saved, false)
  assert.equal(editedText.favorites, 1)
  assert.equal((await get(a, 'discover?scope=saved'))[0].body, editedText.body)
  assert.equal((await api(b, 'DELETE', momentPath)).deleted, true)
  await api(b, 'DELETE', momentPath, undefined, 404)
  await api(b, 'PUT', momentPath, { body: '不可恢复' }, 404)
  await get(b, momentPath, 404)
  assert.equal((await get(b, 'discover?scope=mine')).length, 2)
  assert.deepEqual(await get(a, 'discover?scope=saved'), [])
  const upload = new FormData()
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64'
  )
  upload.append('file', new Blob([png], { type: 'image/png' }), 'photo.png')
  const media = await send(a, 'media/upload', upload, 201)
  const photo = 'media/' + media.id + '/content'
  await get(b, photo, 404)
  assert.deepEqual(await get(a, photo), png)
  assert.deepEqual(await get(a, photo + '?size=thumb'), png)
  await get(b, photo + '?size=thumb', 404)
  const source = readFileSync(resolve(root, 'scripts/connection-avatars/community-campfire.webp'))
  const largeUpload = new FormData()
  largeUpload.append('file', new Blob([source], { type: 'image/webp' }), 'cover.webp')
  // 首播封面已经入库但客户端没有收到成功回执，查回和重传都应只得到本人的同一条记录。
  const uploadKey = uid()
  const coverUploadPath = 'media/upload?liveCoverId=' + uploadKey
  const receiptPath = 'media/live-cover/' + uploadKey
  assert.deepEqual(await get(a, receiptPath), { id: null })
  const [firstCover, repeatedCover] = await Promise.all([send(a, coverUploadPath, upload, 201), send(a, coverUploadPath, upload, 201)])
  assert.deepEqual(repeatedCover, firstCover)
  assert.notEqual(firstCover.id, media.id)
  assert.deepEqual(await get(a, receiptPath), { id: firstCover.id })
  assert.deepEqual(await get(b, receiptPath), { id: null })
  await get(b, 'media/' + firstCover.id + '/content', 404)
  await send(a, coverUploadPath, largeUpload, 409)
  await send(a, 'media/upload?liveCoverId=bad', upload, 422)
  await get(a, 'media/live-cover/bad', 422)
  await get(null, receiptPath, 401)
  const largePhoto = await send(a, 'media/upload', largeUpload, 201)
  const cardPath = 'media/' + largePhoto.id + '/content?size=card'
  const [firstPreview, secondPreview] = await Promise.all([get(a, cardPath), get(a, cardPath)])
  assert.deepEqual(firstPreview, secondPreview)
  assert.ok(firstPreview.length <= source.length)
  await get(b, cardPath, 404)
  const now = Date.parse('2026-03-07T16:00:00Z')
  assert.equal(arrival('letter', now, 'America/New_York'), Date.parse('2026-03-08T13:00:00Z'))
  assert.equal(arrival('bat', Date.parse('2026-01-02T05:15Z'), 'UTC'), Date.parse('2026-01-02T19:15Z'))
  assert.equal(arrival('pigeon', now, 'UTC', 'london', 'shanghai'), now + 12 * 3600000)
  assert.equal(arrival('whisper', now), now + 6 * 3600000)
  for (const carrier of ['whisper', 'letter', 'bat', 'pigeon']) {
    const quote = await send(a, 'letters/quote', { carrier, recipientId: id })
    assert.ok(Date.parse(quote.arrivalAt) > Date.parse(quote.sentAt))
  }
  const form = { carrier: 'pigeon', recipientId: id, body: 'Paid letter', requestId: uid(), expectedPrice: 10 }
  const app = (await one(db, 'SELECT id FROM App WHERE publicId=?', [mainId])).id
  await checkMomentEditing({ db, app, a, b, get, send, api, upload, largeUpload, media })
  const papers = await get(a, 'letters/papers')
  assert.equal(papers.owned, false)
  assert.equal(papers.price, 200)
  assert.deepEqual(papers.prices, { letter: 0, whisper: 0, bottle: 0, pigeon: 10, bat: 10 })
  assert.equal((await get(a, 'features/wallet')).value, 'on')
  // 只在本轮的随机库复现旧开关，任何一个开关关闭都不能付费。
  for (const [enabled, value] of [[0, 'on'], [1, 'off']]) {
    await db.execute("UPDATE AppFeature SET enabled=?,config=JSON_OBJECT('value',?) WHERE appId=? AND `key`='wallet'",
      [enabled, value, app])
    assert.equal((await get(a, 'bootstrap')).features.includes('wallet'), false)
    await get(a, 'wallet', 403)
    await send(a, 'wallet/apple/purchases', {}, 403)
    await api(a, 'POST', 'letters/papers/unlock', { expectedPrice: 200 }, 403, headers, 'WALLET_DISABLED')
    await api(a, 'POST', 'letters', form, 403, headers, 'WALLET_DISABLED')
    const free = await send(a, 'letters', { ...form, carrier: 'letter', expectedPrice: 0, requestId: uid() }, 201)
    assert.equal(Number(free.cost), 0)
    await send(a, 'letters/' + free.id + '/cancel')
    if (!enabled) await assert.rejects(transaction(db, enableWallet), /钱包已停用/)
  }
  assert.equal(await transaction(db, enableWallet), 2)
  assert.equal(await transaction(db, enableWallet), 2)
  assert.equal((await get(a, 'features/wallet')).value, 'on')
  await api(a, 'POST', 'letters/papers/unlock', { expectedPrice: 200 }, 400, headers, 'INSUFFICIENT_BALANCE')
  await api(a, 'POST', 'letters/papers/unlock', { expectedPrice: 1 }, 409, headers, 'PRICE_CHANGED')
  await api(a, 'POST', 'letters', { ...form, paper: 'moonlit' }, 403, headers, 'PAPER_LOCKED')
  await api(a, 'POST', 'letters', { ...form, expectedPrice: 0 }, 409, headers, 'PRICE_CHANGED')
  await send(a, 'letters', form, 400)
  assert.equal((await get(a, 'letters/papers')).owned, false)
  assert.equal((await get(a, 'wallet/transactions')).length, 0)
  await db.execute(
    "INSERT INTO wallets(id,app_id,user_id,balance,currency,updated_at) VALUES (?,?,?,220,'COIN',NOW(3))",
    [uid(), app, a.user.id]
  )
  const [x, y] = await Promise.all([1, 2].map(() => send(a, 'letters', form, [200, 201])))
  assert.equal(x.id, y.id)
  assert.equal(Number(x.balance), 210)
  assert.equal(Number(y.balance), 210)
  assert.equal(Number((await get(a, 'wallet')).balance), 210)
  await get(b, 'letters/' + x.id, 404)
  await Promise.all([1, 2].map(() => send(a, 'letters/' + x.id + '/cancel')))
  assert.equal(Number((await get(a, 'wallet')).balance), 220)
  await Promise.all([1, 2].map(() => send(a, 'letters/papers/unlock', { expectedPrice: 200 })))
  assert.equal(Number((await get(a, 'wallet')).balance), 20)
  assert.equal((await get(a, 'wallet/transactions')).length, 3)
  assert.equal((await get(a, 'letters/papers')).owned, true)
  assert.equal((await get(b, 'letters/papers')).owned, false)
  const bat = { ...form, carrier: 'bat', paper: 'moonlit', mediaId: media.id, requestId: uid() }
  const flight = await send(a, 'letters', bat, 201)
  assert.equal(Number(flight.balance), 10)
  assert.equal((await send(a, 'letters', bat)).id, flight.id)
  await checkTravelling({ db, a, b, flight, get, send, api })
  const refund = await send(a, 'letters/' + flight.id + '/cancel')
  assert.equal(Number(refund.balance), 20)
  assert.deepEqual(await get(b, 'letters?box=travelling&journey=1'), [])
  await get(b, 'letters/' + flight.id + '?journey=1', 404)
  assert.equal((await get(a, 'letters/' + flight.id + '?journey=1')).status, 'cancelled')
  assert.equal(Number((await send(a, 'letters/papers/unlock', { expectedPrice: 200 })).balance), 20)
  const whisper = await send(
    a,
    'letters',
    { ...form, carrier: 'whisper', paper: 'snow', mediaId: media.id, requestId: uid(), expectedPrice: 0 },
    201
  )
  assert.equal((await get(b, 'letters/' + whisper.id)).body, '')
  assert.deepEqual(await get(b, 'letters?box=travelling&journey=1'), [])
  assert.equal((await get(a, 'letters?box=travelling&journey=1'))[0].id, whisper.id)
  assert.equal((await get(b, 'letters?box=inbox'))[0].id, whisper.id)
  await get(b, photo, 404)
  await db.execute('UPDATE doemet_letters SET sent_at=NOW(3)-INTERVAL 3 HOUR WHERE id=?', [whisper.id])
  assert.equal((await get(b, 'letters/' + whisper.id)).body, 'Paid ')
  await db.execute('UPDATE doemet_letters SET arrival_at=NOW(3)-INTERVAL 1 SECOND WHERE id=?', [whisper.id])
  await deliver(db)
  assert.equal((await get(b, 'letters/' + whisper.id)).body, form.body)
  assert.deepEqual(await get(b, photo), png)
  await send(b, 'letters/' + whisper.id + '/read')
  await send(a, 'letters/' + whisper.id + '/cancel', {}, 409)
  await api(a, 'PATCH', 'users/me', { timeZone: 'Asia/Tokyo' })
  assert.equal((await send(a, 'letters/quote', { carrier: 'bat', recipientId: id })).zone, 'Asia/Tokyo')
  assert.equal((await send(a, 'letters/quote', { carrier: 'letter', recipientId: id })).zone, 'Asia/Riyadh')
  await send(
    a,
    'letters',
    { ...form, requestId: uid(), expectedZone: 'UTC', expectedArrivalAt: new Date().toISOString() },
    409
  )
  await send(
    a,
    'letters',
    { ...form, carrier: 'whisper', requestId: uid(), body: '👋'.repeat(121), expectedPrice: 0 },
    422
  )
  const mail = { ...form, carrier: 'whisper', requestId: uid(), body: '👋'.repeat(120), expectedPrice: 0 }
  const readyDraft = { ...draft, ...mail }
  await api(a, 'PUT', 'drafts', readyDraft)
  const sent = await send(a, 'letters', mail, 201)
  assert.deepEqual(await get(a, 'drafts'), [])
  assert.ok((await api(a, 'PUT', 'drafts', readyDraft)).submitted)
  assert.deepEqual(await get(a, 'drafts'), [])
  assert.equal((await get(a, 'submissions/' + mail.requestId)).id, sent.id)
  await db.execute('UPDATE doemet_letters SET sent_at=NOW(3)-INTERVAL 4 MINUTE WHERE id=?', [sent.id])
  assert.equal((await get(b, 'letters/' + sent.id)).body, '👋')
  await send(a, 'letters/' + sent.id + '/cancel', {}, 409)
  await send(a, 'letters/' + sent.id + '/recall')
  assert.equal((await get(b, 'letters/' + sent.id)).status, 'recalled')
  await api(b, 'PUT', 'letters/' + whisper.id + '/save')
  assert.equal((await get(b, 'letters?box=saved'))[0].id, whisper.id)
  await api(b, 'PUT', 'letters/hidden', { ids: [whisper.id] })
  await api(b, 'PUT', 'letters/hidden', { ids: [whisper.id] })
  assert.deepEqual(await get(b, 'letters?box=saved'), [])
  await get(b, 'letters/' + whisper.id, 404)
  await get(b, 'letters/' + whisper.id + '?journey=1', 404)
  assert.equal((await get(a, 'letters/' + whisper.id)).id, whisper.id)
  await send(a, 'bottles', { body: 'private' }, 422)
  const bottle = await send(
    a,
    'bottles',
    { body: '<script>safe</script>', topic: 'Local', paper: 'ocean', confirmPublic: true, requestId: uid(), mediaId: media.id },
    201
  )
  assert.equal((await get(b, 'bottles')).length, 0)
  await get(b, 'bottles/' + bottle.id, 404)
  const sample = { requestId: uid(), body: 'مرحبا 👋' }
  const message = await send(a, 'plaza', sample)
  assert.equal((await send(a, 'plaza', sample)).id, message.id)
  assert.equal((await get(b, 'plaza'))[0].body, sample.body)
  // 导入仅补充历史。普通注册用户看不到受限角色，原有公开发言保留。
  const names = new Set(plazaHistory.map(([, name]) => name))
  for (const name of names) {
    await db.execute(
      `INSERT INTO User(appId,id,externalId,displayName,bio,attributes,updatedAt)
       VALUES(?,?,?,?,'',JSON_OBJECT('fixture',true,'handoff',true),NOW(3))`,
      [app, uid(), 'handoff:' + name, name]
    )
  }
  await checkDailyMoments({ db, app, a, b, get, send, api, media, png })
  assert.equal(await transaction(db, importPlazaHistory), plazaHistory.length)
  const plaza = await get(a, 'plaza?room=world')
  assert.deepEqual(plaza.slice(0, -1).map(item => [item.displayName, item.body]),
    plazaHistory.map(([, name, body]) => [name, body]))
  assert.equal(plaza.at(-1).id, message.id)
  assert.deepEqual((await get(b, 'plaza')).map(item => item.id), plaza.map(item => item.id))
  // 同时发过公开动态的广场作者可以申请，只有广场发言时仍不可申请。
  const profilePath = 'users/' + plaza[0].authorId
  assert.ok(!(await get(b, profilePath)).profileOnly)
  await db.execute(`UPDATE discover_items SET attributes=JSON_REMOVE(attributes,'$.curated')
    WHERE app_id=? AND owner_id=? AND attributes->>'$.curated'='true'`, [app, plaza[0].authorId])
  const author = await get(b, profilePath)
  assert.equal(author.profileOnly, true)
  await send(b, 'users/' + author.id + '/requests', { message: 'Hello', requestId: uid() }, 404)
  await db.query(readFileSync(resolve(root, 'scripts/share-moments.sql'), 'utf8'))
  await db.execute('UPDATE doemet_plaza SET hidden_at=NOW(3) WHERE id=?', [plaza[0].id])
  assert.equal(await transaction(db, importPlazaHistory), 0)
  assert.deepEqual((await get(a, 'plaza')).map(item => item.id), plaza.slice(1).map(item => item.id))
  await send(b, 'reports', { targetType: 'plaza', targetId: message.id, reason: 'test' }, 201)
  // 生成十分之一秒的 PCM 静音，验证真实 multipart 上传、授权读取和拉黑可见性。
  const wav = Buffer.alloc(1644)
  wav.write('RIFF')
  wav.writeUInt32LE(wav.length - 8, 4)
  wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(8000, 24)
  wav.writeUInt32LE(16000, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write('data', 36)
  wav.writeUInt32LE(wav.length - 44, 40)
  const audio = new FormData()
  audio.append('file', new Blob([wav], { type: 'audio/wav' }), 'sample.wav')
  const recording = await send(a, 'plaza?requestId=' + uid(), audio)
  assert.deepEqual(await get(b, 'plaza/' + recording.id + '/audio'), wav)
  await send(a, 'plaza?requestId=' + uid(), upload, 422)
  // 群聊使用上传者的封面，消息仅同房可见。重进、重试和管理权限由服务端判定。
  const cover = await send(a, 'media/upload', upload, 201)
  const coverPath = 'media/' + cover.id + '/content'
  const options = { mode: 'chat', title: 'Room', coverId: cover.id, requestId: uid() }
  await send(b, 'live', options, 422)
  await get(b, coverPath, 404)
  const created = await send(a, 'live', options)
  assert.equal((await send(a, 'live', options)).id, created.id)
  assert.equal(created.videoLive, false)
  const group = 'live/' + created.id
  const history = 'plaza?room=' + created.id
  assert.equal((await get(b, 'live'))[0].coverId, cover.id)
  assert.equal((await get(b, 'live'))[0].hostOnline, 0)
  assert.deepEqual(await get(b, coverPath), png)
  assert.deepEqual(await get(b, coverPath + '?size=card'), png)
  await get(b, history, 403)
  // 主播、列表和失败请求不计浏览。房主首次进房的响应应立即反映当前心跳。
  await send(b, group + '/sync', { viewId: 'x'.repeat(65) }, 422)
  await send(b, group + '/sync', { signal: { type: 'offer' }, viewId: uid() }, 422)
  const firstHost = await send(a, group + '/sync', { viewId: uid() })
  assert.equal(firstHost.hostOnline, 1)
  assert.equal(firstHost.videoLive, false)
  assert.equal(firstHost.viewCount, 0)
  assert.equal(firstHost.memberCount, 1)
  const visit = await send(b, group + '/sync', { visitId: 'first' })
  assert.equal(visit.memberCount, 2)
  assert.equal(visit.viewCount, 1)
  assert.equal((await send(b, group + '/sync', { visitId: 'first' })).viewCount, 1)
  assert.equal(visit.coverId, cover.id)
  assert.equal((await get(b, 'live'))[0].hostOnline, 1)
  await send(a, group + '/control', { action: 'leave' })
  assert.equal((await get(b, 'live'))[0].hostOnline, 0)
  const withoutHost = await send(b, group + '/sync', { visitId: 'first' })
  assert.equal(withoutHost.hostOnline, 0)
  assert.equal(withoutHost.memberCount, 1)
  assert.equal(withoutHost.viewCount, 1)
  assert.equal((await send(a, group + '/sync')).viewCount, 1)
  const line = { body: 'Hello from here!', requestId: uid() }
  const saved = await send(b, history, line)
  assert.equal((await send(b, history, line)).id, saved.id)
  await send(a, history, { body: 'Welcome!', requestId: uid() })
  await send(b, group + '/control', { action: 'leave', visitId: 'first' })
  await get(b, history, 403)
  assert.equal((await send(b, group + '/sync', { visitId: 'second' })).viewCount, 2)
  await send(b, group + '/control', { action: 'leave', visitId: 'first' })
  assert.deepEqual(
    (await get(b, history)).map((item) => item.body),
    [line.body, 'Welcome!']
  )
  assert.equal(
    (await get(a, 'plaza')).some((item) => item.id === saved.id),
    false
  )
  // 同一页面并发重试、看资料后重连，连接编号变化也只计一次。显式退出后再进计新的一次。
  await send(b, group + '/control', { action: 'leave', visitId: 'second' })
  const joined = { visitId: uid(), viewId: uid() }
  const concurrent = await Promise.all([send(b, group + '/sync', joined), send(b, group + '/sync', joined)])
  assert.deepEqual(concurrent.map(state => state.viewCount), [3, 3])
  const resumed = { ...joined, visitId: uid() }
  await send(b, group + '/control', { action: 'leave', visitId: joined.visitId })
  assert.equal((await send(b, group + '/sync', resumed)).viewCount, 3)
  await send(b, group + '/control', { action: 'leave', visitId: resumed.visitId })
  const reentry = await send(b, group + '/sync', { visitId: uid(), viewId: uid() })
  assert.equal(reentry.viewCount, 4)
  assert.equal(reentry.memberCount, 2)
  const key = digest(b.user.id + ':' + joined.viewId)
  assert.ok(await one(db, 'SELECT 1 FROM doemet_live_views WHERE room_id=? AND visit_key=?', [created.id, key]))
  await send(b, group + '/control', { action: 'end' }, 403)
  await send(a, group + '/control', { action: 'mute', target: id })
  await send(b, history, { body: 'muted', requestId: uid() }, 403)
  await send(a, group + '/control', { action: 'unmute', target: id })
  await send(b, history, { body: 'back', requestId: uid() })
  await send(a, group + '/control', { action: 'kick', target: id })
  await send(b, group + '/sync', { viewId: uid() }, 410)
  assert.equal((await send(a, group + '/sync')).viewCount, 4)
  await get(b, history, 410)
  await get(b, coverPath, 404)
  await get(b, coverPath + '?size=card', 404)
  await send(a, group + '/control', { action: 'end' })
  await send(a, group + '/sync', {}, 410)

  // 原来受限的群聊只共享交接历史和开放后的新发言。
  const shared = uid()
  const fixed = a.user.id
  await db.execute('INSERT INTO doemet_live(id,app_id,host_id,title) VALUES(?,?,?,?)', [shared,app,author.id,'Public room'])
  await db.execute(`INSERT INTO doemet_live_chat(room_id,app_id,host_id,cover_id,request_id,sample_for)
    VALUES(?,?,?,?,?,?)`, [shared,app,author.id,cover.id,'handoff:room:June',fixed])
  const path = 'live/' + shared
  const lines = 'plaza?room=' + shared
  await send(b, path + '/sync', {}, 410)
  await db.execute(`INSERT INTO doemet_plaza(id,app_id,author_id,room_id,request_id,body,created_at)
    VALUES(?,?,?,?,?,?,NOW(3)-INTERVAL 1 DAY),(?,?,?,?,?,?,NOW(3)-INTERVAL 1 HOUR)`,
    [uid(),app,author.id,shared,'handoff:room:June:0','History',uid(),app,fixed,shared,uid(),'Private'])
  await db.execute('UPDATE doemet_live_chat SET public_since=NOW(3) WHERE room_id=?', [shared])
  assert.equal((await get(b, 'live'))[0].id, shared)
  // 预置房没有主播心跳。不同账号使用同一页面编号各算一次，历史消息不增加浏览。
  const sharedVisit = { viewId: uid() }
  assert.equal((await send(a, path + '/sync', sharedVisit)).viewCount, 1)
  const visitor = await send(b, path + '/sync', sharedVisit)
  assert.equal(visitor.videoLive, false)
  assert.equal(visitor.offlineUntil, null)
  assert.equal(visitor.viewCount, 2)
  assert.equal(visitor.hostOnline, 0)
  assert.equal((await get(b, 'live'))[0].hostOnline, 0)
  assert.deepEqual((await get(a,lines)).map(row => row.body), ['History','Private'])
  assert.deepEqual((await get(b,lines)).map(row => row.body), ['History'])
  await send(a, lines, {requestId:uid(),body:'New'})
  assert.deepEqual((await get(b,lines)).map(row => row.body), ['History','New'])
  await api(b, 'PUT', 'users/' + author.id + '/block', {})
  await get(b,lines,410)
  await send(b, path + '/sync', { viewId: uid() }, 410)
  assert.equal((await send(a, path + '/sync', sharedVisit)).viewCount, 2)
  assert.ok((await get(b,'plaza')).every(row => row.authorId !== author.id))
  await api(b, 'DELETE', 'users/' + author.id + '/block')
  await db.execute('UPDATE doemet_live SET ended_at=NOW(3) WHERE id=?', [shared])

  const live = await send(a, 'live', { title: 'Test' })
  const room = 'live/' + live.id
  assert.equal((await get(b, 'live'))[0].hostId, a.user.id)
  assert.equal((await get(b, 'live'))[0].hostOnline, 1)
  // 视频房兼容没有编号的旧包，信令往返不计作新访问。
  assert.equal((await send(a, room + '/sync')).viewCount, 0)
  assert.equal((await send(b, room + '/sync')).viewCount, 1)
  const streaming = await send(a, room + '/sync')
  assert.equal(streaming.videoLive, true)
  assert.equal(streaming.coverId, null)
  assert.equal(streaming.members.length, 2)
  assert.equal(streaming.hostOnline, 1)
  assert.equal(streaming.viewCount, 1)
  const offer = await send(a, room + '/sync', { signal: { type: 'offer', sdp: 'local test', to: id } })
  assert.equal(offer.viewCount, 1)
  const receiving = await send(b, room + '/sync')
  assert.equal(receiving.signals[0].from, a.user.id)
  assert.equal(receiving.viewCount, 1)
  const answer = await send(b, room + '/sync', {
    viewId: uid(), signal: { type: 'answer', sdp: 'local answer', to: a.user.id }
  })
  assert.equal(answer.viewCount, 1)
  assert.equal((await send(a, room + '/sync')).signals[0].from, id)
  await send(b, room + '/control', { action: 'leave' })
  assert.equal((await send(b, room + '/sync', joined)).viewCount, 2)
  assert.equal((await send(b, room + '/sync', resumed)).viewCount, 2)
  await send(b, room + '/control', { action: 'end' }, 403)
  await send(a, room + '/control', { action: 'mute', target: id })
  await send(b, 'plaza?room=' + live.id, sample, 403)
  await send(a, room + '/control', { action: 'kick', target: id })
  await send(b, room + '/sync', { viewId: uid() }, 403)
  assert.equal((await send(a, room + '/sync')).viewCount, 2)
  await send(a, room + '/control', { action: 'end' })
  assert.equal((await get(a, 'live')).length, 0)
  await checkCoveredLive(a, b, get, send, cover.id, db, async () => {
    const restarted = await launch()
    base = restarted.base
    db = restarted.db
  })
  await send(a, 'bottles', { requestId: uid(), body: 'Second', topic: 'test', confirmPublic: true }, 409)
  await checkAdmin(base, env, bottle.id)
  assert.equal((await get(b, 'bottles/' + bottle.id)).status, 'published')
  assert.equal((await get(a, 'bootstrap')).rules.feeds, 'off')
  await send(a, 'discover', { body: 'not allowed', requestId: uid() }, 403)
  await api(b, 'PUT', 'discover/' + moment.id, { body: 'not allowed' }, 403)
  const blocked = await send(a, 'letters', { ...form, requestId: uid() }, 201)
  await api(b, 'PUT', 'users/' + a.user.id + '/block', {})
  await get(a, 'letters/' + blocked.id + '?journey=1', 404)
  await get(b, 'letters/' + blocked.id + '?journey=1', 404)
  assert.deepEqual(await get(b, 'letters?box=travelling&journey=1'), [])
  await get(b, 'plaza/' + recording.id + '/audio', 404)
  assert.deepEqual((await get(b, 'plaza')).map(row => row.id), plaza.slice(1, -1).map(row => row.id))
  await get(b, 'bottles/' + bottle.id, 404)
  await get(b, photo, 404)
  await send(a, 'conversations', { userId: id }, 403)
  assert.equal(Number((await get(a, 'wallet')).balance), 20)
  await send(b, 'letters/' + whisper.id + '/read', {}, 404)
  await api(b, 'DELETE', 'users/' + a.user.id + '/block')
  assert.equal((await get(a, 'letters/' + blocked.id)).status, 'cancelled')
  await send(a, 'conversations', { userId: id }, 403)
  // 与旧的互关和实际回复规则一起验收，不能绕过申请或拉黑。
  const apply = { message: 'Hello 👋', requestId: uid() }
  const request = await send(a, 'users/' + id + '/requests', apply, 201)
  assert.equal((await send(a, 'users/' + id + '/requests', apply)).id, request.id)
  await send(a, 'users/me/requests/' + request.id + '/cancel')
  await send(a, 'users/' + id + '/requests', { ...apply, requestId: uid() }, 409)
  const incoming = await send(b, 'users/' + a.user.id + '/requests', { ...apply, requestId: uid() }, 201)
  await send(a, 'users/me/requests/' + incoming.id + '/accept')
  await api(a, 'DELETE', 'users/' + id + '/connection')
  await send(a, 'letters/quote', { recipientId: id, carrier: 'whisper' }, 403)
  await send(a, 'users/' + id + '/requests', { ...apply, requestId: uid() }, 409)
  const otherPassword = token()
  await send(null, 'auth/register', { email: 'test-age@example.test', password: otherPassword }, 422)
  const c = await send(
    null,
    'auth/register',
    { email: 'test-age@example.test', password: otherPassword, adultConfirmed: true },
    201
  )
  await send(c, 'onboarding/draft', { revision: 0, birthday: new Date().toISOString().slice(0, 10) }, 422)
  await send(c, 'onboarding/draft', { revision: 0, birthday: '1996-08-01', school: 'Private' })
  await send(c, 'onboarding/complete', { revision: 1, bio: 'نبذة' })
  await get(c, 'letters/' + whisper.id + '?journey=1', 404)
  const publicProfile = await get(a, 'users/' + c.user.id)
  assert.equal(publicProfile.age, undefined)
  assert.equal(publicProfile.birthday, undefined)
  assert.equal(publicProfile.school, undefined)
  const expires = await send(c, 'users/' + id + '/requests', apply, 201)
  await db.execute('UPDATE connection_requests SET created_at=NOW(3)-INTERVAL 8 DAY WHERE id=?', [expires.id])
  assert.equal((await get(c, 'users/me/requests'))[0].status, 'expired')
  await checkPreviewContent({ db, app, a, b, c, api, get, send, largePhoto, source, published: bottle.id })
  await api(c, 'PATCH', 'users/me', { timeZone: 'Asia/Dubai' })
  const penPal = await send(c, 'users/' + a.user.id + '/requests', { message: 'Hello', requestId: uid() }, 201)
  await send(a, 'users/me/requests/' + penPal.id + '/accept')
  await checkPurchases(c, a, send, get, db, async () => {
    const restarted = await launch()
    base = restarted.base
    db = restarted.db
    return db
  })
  await send(c, 'users/me/delete', { confirm: true, password: 'wrong' }, 403)
  assert.equal((await send(c, 'users/me/delete', { confirm: true, password: otherPassword })).status, 'pending')
  await get(c, 'users/me', 401)
  await send(a, 'auth/logout')
  await get(a, 'users/me', 401)
  // 登录失败不会挤掉原设备。再次登录后，旧设备的访问、续期和实时连接一起失效。
  const firstDevice = await send(null, 'auth/login', { email, password, deviceId: 'first' })
  await send(null, 'auth/login', { email, password: token() }, 401)
  assert.equal((await get(firstDevice, 'session')).active, true)
  const liveTicket = await send(firstDevice, 'realtime/ticket', { deviceId: 'first' })
  const oldSocket = new WebSocket(base.replace('http:', 'ws:') + liveTicket.path, 'rt.' + liveTicket.ticket)
  await once(oldSocket, 'message', { signal: AbortSignal.timeout(5000) })
  const closed = once(oldSocket, 'close', { signal: AbortSignal.timeout(6000) })
  const secondDevice = await send(null, 'auth/login', { email, password, deviceId: 'second' })
  await api(firstDevice, 'GET', 'session', undefined, 401, headers, 'SESSION_REPLACED')
  await get(firstDevice, 'users/me', 401)
  await send(null, 'auth/refresh', { refreshToken: firstDevice.refreshToken }, 401)
  await send(firstDevice, 'auth/logout', {}, 401)
  assert.equal((await get(secondDevice, 'users/me')).id, own.id)
  assert.equal((await closed)[0], 1008)

  // 两台设备同时登录，只允许最后一次提交的会话继续操作，不能靠相同的设备编号绕过。
  const attempts = await Promise.all([0, 1].map(() => send(null, 'auth/login', { email, password, deviceId: 'same' })))
  const results = await Promise.all(attempts.map(device => get(device, 'session', [200, 401])))
  assert.equal(results.filter(item => item?.active).length, 1)
  const winner = results.findIndex(item => item?.active)
  await send(null, 'auth/refresh', { refreshToken: attempts[1 - winner].refreshToken }, 401)
  const latest = await send(null, 'auth/refresh', { refreshToken: attempts[winner].refreshToken })
  await get(secondDevice, 'session', 401)
  await send(latest, 'users/me/delete', { confirm: false, password }, 403)
  await send(latest, 'users/me/delete', { confirm: true, password: 'wrong' }, 403)
  const deletion = await send(latest, 'users/me/delete', { confirm: true, password })
  assert.equal(deletion.status, 'pending')
  await get(latest, 'users/me', 401)
  await get(firstDevice, 'users/me', 401)
  await get(secondDevice, 'users/me', 401)
  await send(null, 'auth/login', { email, password }, 404)
  // 仅在随机库校验登录协议，签发者密钥不写入应用或服务器。
  async function authorization(account, subject, audience = 'doemet.local.test') {
    const purpose = account ? 'delete' : 'login'
    const { nonce } = await send(account, 'auth/apple/challenge', { purpose })
    const identityToken = await new SignJWT({ nonce })
      .setProtectedHeader({ alg: 'RS256' }).setIssuedAt().setExpirationTime('5m')
      .setAudience(audience).setIssuer('https://appleid.apple.com').setSubject(subject).sign(signingKey)
    return { identityToken, nonce }
  }
  await send(null, 'auth/apple/login', await authorization(null, 'person', 'other.app'), 401)
  const firstApple = await authorization(null, 'person')
  const pendingApple = await send(null, 'auth/apple/login', firstApple)
  assert.equal(pendingApple.user, undefined)
  assert.ok(pendingApple.registrationTicket)
  await send(null, 'auth/apple/login', firstApple, 401)
  await send(null, 'auth/apple/register', pendingApple, 422)
  const registration = { ...pendingApple, adultConfirmed: true }
  const signed = await send(null, 'auth/apple/register', registration, 201)
  assert.equal(signed.user.appleAccount, true)
  assert.equal(signed.user.onboardingCompletedAt, null)
  await send(null, 'auth/apple/register', registration, 401)
  const again = await send(null, 'auth/apple/login', await authorization(null, 'person'))
  assert.equal(again.user.id, signed.user.id)
  await api(signed, 'GET', 'session', undefined, 401, headers, 'SESSION_REPLACED')
  await send(null, 'auth/refresh', { refreshToken: signed.refreshToken }, 401)
  assert.equal((await get(again, 'users/me')).appleAccount, true)
  await send(again, 'users/me/delete', { ...await authorization(again, 'other'), confirm: true }, 403)
  await send(again, 'users/me/delete', { ...await authorization(again, 'person'), confirm: true })
  await get(signed, 'users/me', 401)
  console.log('Doemet 专项通过，共 ' + requests + ' 次客户端请求，另已验证后台登录、审核、配置版本及退出。')
}

async function checkTravelling({ db, a, b, flight, get, send, api }) {
  const path = 'letters/' + flight.id
  const list = 'letters?box=travelling&journey=1'
  // 旧版信箱只展现自己寄出的内容，普通详情不能提前阅读来信。
  await get(null, list, 401)
  await get(b, path, 404)
  assert.deepEqual(await get(b, 'letters?box=travelling'), [])
  assert.deepEqual(await get(b, 'letters?box=inbox'), [])
  const original = await get(a, path)
  assert.equal(original.serverNow, undefined)
  assert.equal(original.canCancel, true)
  assert.equal(original.body, flight.body)
  assert.equal(original.mediaId, flight.mediaId)
  assert.equal(original.paper, 'moonlit')

  // 两人互寄，双方列表均先显示自己寄出的，再显示寄给自己的。
  const reply = await send(b, 'letters', {
    carrier: 'letter', recipientId: a.user.id, body: 'On the way back', requestId: uid(), expectedPrice: 0
  }, 201)
  const first = await get(a, list)
  const second = await get(b, list)
  assert.deepEqual(first.map(item => item.id), [flight.id, reply.id])
  assert.deepEqual(second.map(item => item.id), [reply.id, flight.id])
  assert.deepEqual(first[0], { ...original, serverNow: first[0].serverNow })
  assert.equal(first[0].serverNow, first[1].serverNow)
  assert.equal(first[1].body, undefined)
  assert.equal(first[1].peerName, b.user.displayName)
  assert.deepEqual((await get(b, 'letters?box=travelling')).map(item => item.id), [reply.id])
  const detail = await get(b, path + '?journey=1')
  for (const incoming of [second[1], detail]) {
    assert.ok(Date.parse(incoming.serverNow) >= Date.parse(flight.sentAt))
    assert.ok(Date.parse(incoming.serverNow) < Date.parse(flight.arrivalAt))
    assert.deepEqual(incoming, {
      id: flight.id, senderId: a.user.id, recipientId: b.user.id,
      peerName: a.user.displayName, avatarId: a.user.avatarId,
      carrier: 'bat', status: 'travelling', sentAt: flight.sentAt, arrivalAt: flight.arrivalAt,
      serverNow: incoming.serverNow
    })
  }
  await get(b, 'media/' + flight.mediaId + '/content', 404)
  await send(b, path + '/read', {}, 404)
  await api(b, 'PUT', path + '/save', {}, 404)
  await send(b, path + '/cancel', {}, 404)
  assert.equal((await get(a, path + '?journey=1')).readAt, null)

  // 到达后自动移出双方在途列表，收件人可以看到正文，打开详情本身不会标记已读。
  await db.execute('UPDATE doemet_letters SET arrival_at=NOW(3)-INTERVAL 1 SECOND WHERE id=?', [reply.id])
  const arrived = await get(a, 'letters/' + reply.id + '?journey=1')
  assert.equal(arrived.status, 'arrived')
  assert.equal(arrived.body, reply.body)
  assert.equal(arrived.readAt, null)
  assert.deepEqual((await get(a, list)).map(item => item.id), [flight.id])
  assert.deepEqual((await get(b, list)).map(item => item.id), [flight.id])
  assert.ok((await get(a, 'letters?box=inbox')).some(item => item.id === reply.id))
}

// 只在随机验收库内模拟全新安装。签名私钥不出进程，应用会话和用户会话分别验证。
async function registerIOSPeer(api, legacyHeaders, account) {
  const app = { 'X-App-Id': mainId }
  const wrongApp = { 'X-App-Id': '00000000' }
  const challengePath = 'auth/ios/challenge'
  const sessionPath = 'auth/ios/session'
  const keys = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
  const publicKey = keys.publicKey.export({ type: 'spki', format: 'der' }).toString('base64')

  async function proof(privateKey) {
    const data = await api(null, 'POST', challengePath, { publicKey }, 200, app)
    assert.ok(typeof data.challenge === 'string' && data.challenge.length > 0)
    assert.ok(!data.clientToken && !data.accessToken && !data.refreshToken)
    const bytes = Buffer.from('doemet.ios.v1:' + mainId + ':' + data.challenge)
    const signature = sign('sha256', bytes, privateKey).toString('base64')
    return { challenge: data.challenge, signature }
  }

  await api(null, 'GET', 'bootstrap', undefined, 401, app)
  await api(null, 'POST', challengePath, { publicKey: 'invalid' }, 422, app)
  const other = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
  const invalid = await proof(other.privateKey)
  await api(null, 'POST', sessionPath, invalid, 403, app, 'INVALID_CLIENT_SIGNATURE')
  await api(null, 'POST', sessionPath, invalid, 403, app, 'CLIENT_CHALLENGE_EXPIRED')
  const signed = await proof(keys.privateKey)
  const issued = await api(null, 'POST', sessionPath, signed, 200, app)
  assert.deepEqual(Object.keys(issued).sort(), ['clientToken', 'expiresIn'])
  assert.ok(typeof issued.clientToken === 'string' && issued.clientToken.length > 0)
  assert.equal(issued.expiresIn, 1800)
  await api(null, 'POST', sessionPath, signed, 403, app, 'CLIENT_CHALLENGE_EXPIRED')

  const client = { ...app, 'X-Doemet-Client-Token': issued.clientToken }
  const mixed = { ...legacyHeaders, ...client }
  for (const headers of [wrongApp, legacyHeaders, client]) {
    await api(null, 'POST', challengePath, { publicKey }, 403, headers)
    await api(null, 'POST', sessionPath, await proof(keys.privateKey), 403, headers)
  }
  await api(null, 'GET', 'bootstrap', undefined, 403, mixed)
  await api(null, 'GET', 'bootstrap', undefined, 403, { ...client, ...wrongApp })
  const bootstrap = await api(null, 'GET', 'bootstrap', undefined, 200, client)
  assert.equal(bootstrap.publicId, mainId)
  assert.ok(!bootstrap.accessToken && !bootstrap.refreshToken)
  await api(null, 'GET', 'users/me', undefined, 401, client)
  await api(null, 'POST', 'realtime/ticket', { deviceId: uid() }, 401, client)

  // 新安装注册后再次登录，注册时签发的会话也应失效。
  const registered = await api(null, 'POST', 'auth/register',
    { ...account, displayName: 'Local peer', adultConfirmed: true }, 201, client)
  const userId = registered.user.id
  assert.equal((await api(registered, 'GET', 'users/me', undefined, 200, client)).id, userId)

  // 重新获取客户端凭据后仍可使用原有账号会话，单次接入失败不会消耗用户刷新令牌。
  const login = await api(null, 'POST', 'auth/login', account, 200, client)
  assert.equal(login.user.id, userId)
  await api(registered, 'GET', 'users/me', undefined, 401, client, 'SESSION_REPLACED')
  await api(null, 'POST', 'auth/refresh', { refreshToken: registered.refreshToken }, 401, client)
  const stale = { ...app, 'X-Doemet-Client-Token': token() }
  const refresh = { refreshToken: login.refreshToken }
  await api(null, 'POST', 'auth/refresh', refresh, 403, stale, 'CLIENT_SESSION_EXPIRED')
  const renewed = await api(null, 'POST', sessionPath, await proof(keys.privateKey), 200, app)
  assert.ok(renewed.clientToken !== issued.clientToken)
  const next = { ...app, 'X-Doemet-Client-Token': renewed.clientToken }
  assert.equal((await api(login, 'GET', 'users/me', undefined, 200, next)).id, userId)
  const rotated = await api(null, 'POST', 'auth/refresh', refresh, 200, next)
  await api(login, 'GET', 'users/me', undefined, 401, next)
  assert.equal((await api(rotated, 'GET', 'users/me', undefined, 200, next)).id, userId)
  await api(rotated, 'POST', 'auth/logout', {}, 200, next)
  await api(rotated, 'GET', 'users/me', undefined, 401, next)
  return api(null, 'POST', 'auth/login', account, 200, next)
}

async function checkPurchases(buyer, other, send, get, db, restart) {
  const path = 'wallet/apple/purchases'
  const body = {
    productId: products[0][0],
    transactionId: '100000001',
    receipt: Buffer.alloc(76000, 1).toString('base64'),
    grantAmount: 999999
  }
  const item = {
    product_id: body.productId, transaction_id: body.transactionId, original_transaction_id: body.transactionId,
    quantity: '1', app_account_token: buyer.user.id
  }
  const receipt = { bundle_id: 'com.doemet.app', app_item_id: 6852989426, in_app: [item] }
  const original = globalThis.fetch
  const calls = []
  let mode = 'offline'
  let appleStatus = 0
  let latest
  // 仅此独立库场景拦截 Apple 请求，客户端仍通过真实的本机 HTTP 接口验收。
  globalThis.fetch = async (url, options) => {
    if (String(url).startsWith('http://127.0.0.1:')) return original(url, options)
    calls.push(url)
    assert.equal(options.redirect, 'error')
    assert.equal(JSON.parse(options.body)['receipt-data'], body.receipt)
    if (mode === 'offline') throw Error('离线')
    if (mode === 'Sandbox' && url === 'https://buy.itunes.apple.com/verifyReceipt') {
      return Response.json({ status: 21007 })
    }
    return Response.json({ status: appleStatus, environment: mode, receipt, latest_receipt_info: latest })
  }
  try {
    await db.execute(`INSERT INTO wallets(id,app_id,user_id,currency,balance,updated_at)
      SELECT ?,appId,id,'COIN',20,NOW(3) FROM User WHERE id=?
      ON DUPLICATE KEY UPDATE balance=20`, [uid(), buyer.user.id])
    const before = Number((await get(buyer, 'wallet')).balance)
    assert.equal(before, 20)
    await send(buyer, path, body, 503)
    mode = 'Sandbox'
    const sandbox = await send(buyer, path, body)
    assert.equal(sandbox.status, 'credited')
    assert.equal(sandbox.sandbox, true)
    assert.equal(sandbox.entry.currency, 'SANDBOX')
    assert.equal(sandbox.balance, before + 135)
    assert.deepEqual(await send(buyer, path, body), sandbox)
    assert.equal((await get(buyer, 'wallet')).currency, 'SANDBOX')
    assert.deepEqual(calls.slice(-2), [
      'https://buy.itunes.apple.com/verifyReceipt', 'https://sandbox.itunes.apple.com/verifyReceipt'
    ])
    const paper = { expectedPrice: 200 }
    await send(buyer, 'letters/papers/unlock', paper, 400)
    const nextId = '100000005'
    receipt.in_app.push({ ...item, transaction_id: nextId, original_transaction_id: nextId })
    const second = await send(buyer, path, { ...body, transactionId: nextId })
    assert.equal(second.balance, before + 270)
    receipt.in_app.pop()
    await Promise.all([1, 2].map(() => send(buyer, 'letters/papers/unlock', paper)))
    assert.equal((await get(buyer, 'letters/papers')).owned, true)
    const paid = { recipientId: other.user.id, body: 'Hello', carrier: 'bat', expectedPrice: 10, paper: 'ocean' }
    const letter = await send(buyer, 'letters', { ...paid, requestId: uid() }, 201)
    assert.equal(Number(letter.balance), before + 60)
    const outstanding = await send(buyer, 'letters', { ...paid, requestId: uid() }, 201)
    assert.equal(Number(outstanding.balance), before + 50)
    assert.equal(Number((await send(buyer, 'letters/' + letter.id + '/cancel')).balance), before + 60)
    const sandboxHistory = await get(buyer, 'wallet/transactions')
    assert.equal(sandboxHistory.length, 6)
    assert.ok(sandboxHistory.every(x => x.currency === 'SANDBOX'))
    mode = 'Production'
    appleStatus = 21103
    await send(buyer, path, body, 503)
    appleStatus = 21002
    await send(buyer, path, body, 422)
    appleStatus = 0
    await send(other, path, body, 422)
    await send(buyer, path, { ...body, productId: products[1][0] }, 422)
    await send(buyer, path, { ...body, transactionId: '987654321' }, 422)
    receipt.app_item_id = 1
    await send(buyer, path, body, 422)
    receipt.app_item_id = 6852989426
    delete item.app_account_token
    await send(buyer, path, body, 422)
    latest = [{ ...item, app_account_token: buyer.user.id.toUpperCase() }]
    latest[0].cancellation_date_ms = '1000'
    await send(buyer, path, body, 422)
    delete latest[0].cancellation_date_ms
    receipt.bundle_id = 'com.example.invalid'
    await send(buyer, path, body, 422)
    receipt.bundle_id = 'com.doemet.app'
    item.cancellation_date_ms = '1000'
    await send(buyer, path, body, 422)
    delete item.cancellation_date_ms
    assert.equal(Number((await get(buyer, 'wallet')).balance), before + 60)
    const liveWallet = await one(db, "SELECT balance FROM wallets WHERE user_id=? AND currency='COIN'", [buyer.user.id])
    assert.equal(Number(liveWallet?.balance ?? 0), before)
    const queued = { ...body, transactionId: '100000099', purchasedAtMs: 1790000000500 }
    item.purchase_date_ms = '1790000000000'
    await send(buyer, path, { ...queued, purchasedAtMs: 1790000001000 }, 422)
    receipt.in_app.push({ ...item, transaction_id: '100000002', original_transaction_id: '100000002' })
    await send(buyer, path, queued, 422)
    receipt.in_app.pop()
    const [first, replay] = await Promise.all([send(buyer, path, queued), send(buyer, path, queued)])
    assert.deepEqual(first, replay)
    assert.equal(first.transactionId, queued.transactionId)
    assert.equal(first.verifiedId, body.transactionId)
    assert.equal((await send(buyer, path, body)).entry.id, first.entry.id)
    assert.equal(first.status, 'credited')
    assert.equal(first.balance, before + 135)
    assert.equal(first.currency, 'COIN')
    assert.equal((await get(buyer, 'letters/papers')).owned, false)
    await send(buyer, 'letters', { ...paid, requestId: uid() }, 403)
    const refund = await send(buyer, 'letters/' + outstanding.id + '/cancel')
    assert.equal(Number(refund.balance), before + 135)
    const isolated = await one(db, "SELECT balance FROM wallets WHERE user_id=? AND currency='SANDBOX'", [buyer.user.id])
    assert.equal(Number(isolated.balance), before + 70)
    assert.equal(first.userId, buyer.user.id)
    assert.equal(Number(first.entry.amount), 135)
    assert.equal(Number((await get(buyer, 'wallet')).balance), before + 135)
    const history = await get(buyer, 'wallet/transactions')
    assert.deepEqual(history.filter(row => row.type === 'apple_purchase'), [first.entry])
    // 重启隔离服务后仍能识别已记账的收据，七档商品再逐一验证。
    db = await restart()
    assert.equal((await send(buyer, path, body)).entry.id, first.entry.id)
    let expected = first.balance
    for (const [index, [productId, diamonds]] of products.entries()) {
      const transactionId = String(200000001 + index)
      const pack = { ...body, transactionId, productId, sandbox: true }
      receipt.in_app = [{
        product_id: productId, transaction_id: transactionId, original_transaction_id: transactionId,
        app_account_token: buyer.user.id, quantity: '1'
      }]
      expected += Number(diamonds)
      const credited = await send(buyer, path, pack)
      assert.equal(credited.currency, 'COIN')
      assert.equal(credited.balance, expected)
      assert.deepEqual(await send(buyer, path, pack), credited)
    }
    const [[counts]] = await db.execute(`SELECT SUM(status='completed') AS paid,SUM(status='sandbox') AS isolated
      FROM purchase_transactions WHERE user_id=?`, [buyer.user.id])
    assert.equal(Number(counts.paid), 8)
    assert.equal(Number(counts.isolated), 2)
  } finally {
    globalThis.fetch = original
  }
}

async function checkCoveredLive(host, viewer, get, send, coverId, db, restart) {
  const options = { mode: 'video', title: 'A walk in the snow', coverId, requestId: uid() }
  const cover = 'media/' + coverId + '/content'
  await send(viewer, 'live', options, 422)
  await send(host, 'live', { ...options, coverId: null }, 422)
  await send(host, 'live', { ...options, requestId: '' }, 422)
  await send(host, 'live', { ...options, mode: 'chat', requestId: 'VIDEO:' + options.requestId }, 422)
  assert.deepEqual(await get(viewer, 'live'), [])
  await get(viewer, cover, 404)
  const [created, duplicate] = await Promise.all([send(host, 'live', options), send(host, 'live', options)])
  assert.deepEqual(created, duplicate)
  assert.equal(created.videoLive, true)
  assert.equal(created.coverId, coverId)
  await send(host, 'live', { ...options, title: 'Changed' }, 409)
  const list = await get(viewer, 'live')
  assert.equal(list.length, 1)
  assert.equal(list[0].videoLive, true)
  assert.equal(list[0].hostOnline, 1)
  assert.equal(list[0].offlineUntil, null)
  assert.ok(Date.parse(list[0].serverNow) >= Date.parse(list[0].startedAt))
  assert.equal(list[0].coverId, coverId)
  assert.doesNotMatch(JSON.stringify(list), /request_id|requestId|videoCover|visit_id|sample_for/)
  await get(viewer, cover)

  const path = 'live/' + created.id
  const history = 'plaza?room=' + created.id
  const hostVisit = { visitId: uid(), viewId: uid(), broadcasting: true }
  const visit = { visitId: uid(), viewId: uid(), broadcasting: false }
  const otherDevice = { visitId: uid(), viewId: uid(), broadcasting: false }
  const target = viewer.user.id
  const actor = host.user.id
  const first = await send(host, path + '/sync', hostVisit)
  assert.equal(first.videoLive, true)
  assert.equal(first.viewCount, 0)
  const watching = await send(viewer, path + '/sync', visit)
  assert.equal(watching.videoLive, true)
  assert.equal(watching.coverId, coverId)
  assert.equal(watching.viewCount, 1)
  const offer = { signal: { to: target, type: 'offer', sdp: 'offer' } }
  const answer = { signal: { to: actor, type: 'answer', sdp: 'answer' } }
  await send(host, path + '/sync', offer)
  assert.equal((await send(viewer, path + '/sync', visit)).signals[0].from, actor)
  await send(viewer, path + '/sync', answer)
  // 同账号的非推流设备不取走信令，离开时不影响原设备。观众不能声明自己为主播。
  const mirror = await send(host, path + '/sync', otherDevice)
  assert.deepEqual(mirror.signals, [])
  assert.equal(mirror.viewCount, 1)
  await send(host, path + '/control', { action: 'leave', ...otherDevice })
  await send(host, path + '/sync', { ...offer, broadcasting: false }, 403)
  await send(viewer, path + '/control', { action: 'end', broadcasting: true }, 403)
  assert.equal((await send(host, path + '/sync', hostVisit)).signals[0].from, target)
  const message = await send(viewer, history, { body: 'Hello', requestId: uid() })
  await send(viewer, path + '/control', { action: 'end' }, 403)
  await send(host, path + '/control', { action: 'mute', target })
  await send(viewer, history, { body: 'Muted', requestId: uid() }, 403)
  const audience = (await send(host, path + '/sync', hostVisit)).members.find(item => item.id === target)
  assert.equal(audience.muted, true)
  assert.ok(Object.hasOwn(audience, 'avatarId'))
  await send(viewer, path + '/control', { action: 'pause', ...visit }, 403)
  await send(viewer, path + '/control', { action: 'resume', ...visit }, 403)
  await send(host, path + '/control', { action: 'pause', visitId: uid() }, 409)
  await send(host, path + '/control', { action: 'leave', visitId: uid() })
  assert.equal((await send(viewer, path + '/sync', visit)).videoLive, true)

  // 主播离开后原地降为离线房，继续使用原封面、历史、浏览量和禁言权限。
  await send(host, path + '/control', { action: 'leave', ...hostVisit })
  assert.equal((await send(viewer, path + '/sync', answer)).sent, false)
  const offline = await send(viewer, path + '/sync', visit)
  assert.equal(offline.id, created.id)
  assert.equal(offline.videoLive, false)
  const timeLeft = Date.parse(offline.offlineUntil) - Date.parse(offline.serverNow)
  assert.ok(timeLeft <= 60000 && timeLeft > 55000)
  assert.equal(offline.hostOnline, 0)
  assert.equal(offline.viewCount, 1)
  assert.equal(offline.coverId, coverId)
  assert.equal(offline.members[0].muted, 1)
  assert.deepEqual(offline.signals, [])
  assert.equal((await get(viewer, history))[0].id, message.id)
  await send(viewer, history, { body: 'Still muted', requestId: uid() }, 403)
  const browsing = await send(host, path + '/sync', otherDevice)
  assert.equal(browsing.videoLive, false)
  assert.equal(browsing.hostOnline, 0)
  assert.equal((await get(viewer, 'live'))[0].hostOnline, 0)
  assert.deepEqual(await send(host, 'live', options), { ...created, videoLive: false })
  // 重复暂离不延长倒计时。新设备恢复后沿用原房间，旧页面回调不能使其离线。
  const repeated = await send(host, path + '/control', { action: 'pause', ...hostVisit })
  assert.equal(repeated.offlineUntil, offline.offlineUntil)
  const resume = { action: 'resume', visitId: uid() }
  const again = await send(host, path + '/control', resume)
  assert.equal(again.id, created.id)
  assert.equal(again.startedAt, first.startedAt)
  assert.equal(again.videoLive, true)
  assert.deepEqual(await send(host, path + '/control', resume), again)
  await send(host, path + '/control', { action: 'end', offlineUntil: offline.offlineUntil }, 409)
  await send(host, path + '/control', { action: 'end', ...hostVisit }, 409)
  await send(host, path + '/control', { action: 'resume', visitId: uid() }, 409)
  await send(host, path + '/control', { action: 'leave', ...hostVisit })
  await send(host, path + '/sync', hostVisit, 409)
  const continued = await send(viewer, path + '/sync', visit)
  assert.equal(continued.videoLive, true)
  assert.equal(continued.viewCount, 1)
  assert.equal(continued.members.find(member => member.id === target).muted, true)
  assert.equal((await get(viewer, history))[0].id, message.id)
  await send(viewer, history, { body: 'Muted after resume', requestId: uid() }, 403)
  const hostAgain = { ...hostVisit, visitId: resume.visitId }
  assert.equal((await send(host, path + '/sync', hostAgain)).offlineUntil, null)
  await send(host, path + '/control', { action: 'unmute', target })
  await send(viewer, history, { body: 'Still here', requestId: uid() })
  const paused = await send(host, path + '/control', { action: 'pause', ...hostAgain })
  assert.ok(Date.parse(paused.offlineUntil) > Date.parse(paused.serverNow))
  assert.equal((await get(host, 'live'))[0].offlineUntil, paused.offlineUntil)
  // 移动独立库中的截止时间，不等待定时清理也必须马上拒绝恢复和访问。
  await db.execute('UPDATE doemet_live_chat SET offline_until=NOW(3)-INTERVAL 1 SECOND WHERE room_id=?', [created.id])
  assert.deepEqual(await get(viewer, 'live'), [])
  await send(host, path + '/control', resume, 410)
  await get(viewer, history, 410)
  await send(host, 'live', options, 410)
  await send(viewer, path + '/sync', visit, 410)
  await get(viewer, cover, 404)

  // 模拟超过主播心跳期限，证明无需等待清理任务，下一次同步即可读取离线房。
  const idle = await send(host, 'live', { ...options, requestId: uid() })
  const idlePath = 'live/' + idle.id
  await send(host, idlePath + '/sync', hostVisit)
  await send(viewer, idlePath + '/sync', visit)
  const now = Date.now
  try {
    Date.now = () => now() + 24000
    assert.equal((await send(host, idlePath + '/sync', otherDevice)).videoLive, true)
    Date.now = () => now() + 26000
    const expired = await send(viewer, idlePath + '/sync', visit)
    assert.equal(expired.videoLive, false)
    assert.equal(expired.hostOnline, 0)
    assert.equal(expired.viewCount, 1)
  } finally {
    Date.now = now
  }
  await send(host, idlePath + '/control', { action: 'end' })

  // 关闭并重新启动独立验收服务。短时间内数据库仍有主播心跳，也不能误报正在推流。
  const kicked = await send(host, 'live', { ...options, requestId: uid() })
  const kickedPath = 'live/' + kicked.id
  await send(host, kickedPath + '/sync', hostVisit)
  await send(viewer, kickedPath + '/sync', visit)
  await send(host, kickedPath + '/control', { action: 'kick', target })
  await send(viewer, kickedPath + '/sync', visit, 410)
  const current = await send(host, 'live', { ...options, requestId: uid() })
  const currentPath = 'live/' + current.id
  const messages = 'plaza?room=' + current.id
  await send(host, currentPath + '/sync', hostVisit)
  await send(viewer, currentPath + '/sync', visit)
  await send(viewer, messages, { body: 'Before restart', requestId: uid() })
  await send(host, currentPath + '/control', { action: 'mute', target })
  await restart()
  const remaining = await get(viewer, 'live')
  assert.equal(remaining.length, 1)
  assert.equal(remaining[0].id, current.id)
  assert.ok(Date.parse(remaining[0].offlineUntil) > Date.parse(remaining[0].serverNow))
  assert.equal(remaining[0].videoLive, false)
  assert.equal(remaining[0].hostOnline, 0)
  assert.equal(remaining[0].coverId, coverId)
  await send(viewer, kickedPath + '/sync', visit, 410)
  const resumed = await send(viewer, currentPath + '/sync', visit)
  assert.equal(resumed.videoLive, false)
  assert.equal(resumed.viewCount, 1)
  assert.equal((await get(viewer, messages))[0].body, 'Before restart')
  await send(viewer, messages, { body: 'Still muted', requestId: uid() }, 403)
  await send(host, currentPath + '/control', { action: 'end', offlineUntil: remaining[0].offlineUntil })
  await send(host, kickedPath + '/control', { action: 'end' })
  const closed = await send(host, 'live', { ...options, requestId: uid() })
  await send(host, 'live/' + closed.id + '/control', { action: 'end' })
  await send(viewer, 'live/' + closed.id + '/sync', visit, 410)
  assert.deepEqual(await get(host, 'live'), [])
}

async function checkMomentEditing({ db, app, a, b, get, send, api, upload, largeUpload, media }) {
  const mine = 'discover?scope=mine'
  const draft = { requestId: uid(), body: 'Old caption', title: 'Old caption', tags: ['books', 'art'] }
  const original = await send(b, 'discover', draft, 201)
  const path = 'discover/' + original.id
  const metadata = 'SELECT external_id,created_at,published_at,tags,attributes FROM discover_items WHERE app_id=? AND id=?'
  const before = await one(db, metadata, [app, original.id])
  const first = await send(b, 'media/upload', upload, 201)
  const second = await send(b, 'media/upload', largeUpload, 201)
  const edit = { body: 'كورنيش 🌊 清晨', mediaId: first.id }

  // 拒绝越权、无效正文、已失效的图片和非图片媒体。失败时正文和附件必须同时保留原值。
  await api(null, 'PUT', path, edit, 401)
  await api(a, 'PUT', path, { body: 'Other user', ownerId: b.user.id, mediaId: media.id }, 404)
  await api(b, 'PUT', path, { ...edit, body: '   ' }, 422)
  await api(b, 'PUT', path, { ...edit, body: 'a'.repeat(1501) }, 422)
  await api(b, 'PUT', path, { ...edit, mediaId: media.id }, 422)
  await api(b, 'PUT', path, { ...edit, mediaId: uid() }, 422)
  await db.execute("UPDATE Media SET status='disabled' WHERE id=?", [first.id])
  await api(b, 'PUT', path, edit, 422)
  await db.execute("UPDATE Media SET status='active',deletedAt=NOW(3) WHERE id=?", [first.id])
  await api(b, 'PUT', path, edit, 422)
  await db.execute("UPDATE Media SET deletedAt=NULL,mime='audio/wav' WHERE id=?", [first.id])
  await api(b, 'PUT', path, edit, 422)
  await db.execute("UPDATE Media SET mime='image/png' WHERE id=?", [first.id])
  assert.deepEqual(await get(b, path), original)

  await api(a, 'PUT', path + '/favorite', {})
  await api(a, 'PUT', path + '/like', {})
  assert.equal((await get(b, mine)).find(item => item.id === original.id).saved, false)
  await api(b, 'PUT', path + '/favorite', {})
  const [edited, duplicate] = await Promise.all([api(b, 'PUT', path, edit), api(b, 'PUT', path, edit)])
  assert.deepEqual(edited, duplicate)
  assert.deepEqual(edited, { ...original, ...edit, title: edit.body, saved: true, favorites: 2, likes: 1 })
  assert.deepEqual((await get(b, mine)).find(item => item.id === original.id), edited)
  await send(b, 'discover', draft, 409)
  assert.equal((await get(a, 'discover?scope=saved'))[0].title, edit.body)
  await api(a, 'PUT', path + '/hide', {})

  // 保持原图和更换图片都不转移发布者、覆盖标签、清除他人的隐藏记录或生成第二条动态。
  const keep = await api(b, 'PUT', path, { body: 'Keep photo' })
  assert.equal(keep.mediaId, first.id)
  await api(b, 'DELETE', path + '/favorite')
  const replacement = { body: '长'.repeat(256), mediaId: second.id, tags: [], title: 'Old', ownerId: a.user.id }
  const changed = await api(b, 'PUT', path, replacement)
  assert.equal(changed.title, '')
  assert.equal(changed.body, replacement.body)
  assert.equal(changed.ownerId, b.user.id)
  assert.equal(changed.mediaId, second.id)
  assert.equal(changed.saved, false)
  assert.equal(changed.favorites, 1)
  assert.deepEqual(changed.tags, draft.tags)
  assert.deepEqual(await get(a, 'discover?scope=saved'), [])
  assert.deepEqual(await one(db, metadata, [app, original.id]), before)
  const [links] = await db.execute('SELECT media_id FROM discover_media WHERE app_id=? AND discover_item_id=?', [app, original.id])
  assert.deepEqual(links, [{ media_id: second.id }])
  await get(a, 'media/' + first.id, 404)
  assert.equal((await get(b, 'media/' + first.id)).id, first.id)

  for (const status of ['pending', 'hidden', 'rejected']) {
    await db.execute('UPDATE discover_items SET status=? WHERE id=?', [status, original.id])
    await api(b, 'PUT', path, { ...edit, status: 'published' }, 404)
    await get(b, path, 404)
  }
  await db.execute("UPDATE discover_items SET status='published',attributes=JSON_OBJECT('editable',false) WHERE id=?", [original.id])
  await api(b, 'PUT', path, edit, 404)
  assert.equal((await get(b, path)).body, replacement.body)
  await api(b, 'DELETE', path)
  assert.equal((await get(b, mine)).length, 2)
}

async function checkDailyMoments({ db, app, a, b, get, send, api, media, png }) {
  assert.equal(nextMomentDay(Date.parse('2026-03-08T06:00Z'), 'America/New_York'), Date.parse('2026-03-09T04:00Z'))
  assert.equal(nextMomentDay(Date.parse('2026-12-31T19:00Z')), Date.parse('2027-01-01T00:00Z'))
  const feed = 'discover?scope=all'
  const entries = JSON.parse(readFileSync(resolve(root, 'scripts/moments.json')))
  const restricted = uid()
  let first
  for (const entry of entries) {
    const external = 'handoff:' + entry.name
    let owner = await one(db, 'SELECT id FROM User WHERE appId=? AND externalId=?', [app, external])
    if (!owner) {
      owner = { id: uid() }
      await db.execute(`INSERT INTO User(appId,id,externalId,displayName,bio,attributes,updatedAt)
        VALUES(?,?,?,?,'',JSON_OBJECT('fixture',true,'handoff',true),NOW(3))`, [app,owner.id,external,entry.name])
    }
    const id = uid()
    await db.execute(`INSERT INTO discover_items(id,app_id,external_id,owner_id,kind,title,description,tags,attributes,published_at,updated_at)
      VALUES(?,?,?,?,'moment',?,'',?,JSON_OBJECT('fixture',true),NOW(3),NOW(3))`,
      [id,app,'handoff:' + entry.photo,owner.id,entry.title,JSON.stringify(entry.tags)])
    if (!first) first = { id, author: owner.id }
  }
  await db.execute(`INSERT INTO discover_items(id,app_id,external_id,owner_id,kind,title,description,tags,attributes,published_at,updated_at)
    VALUES(?,?,'handoff:private',?,'moment','Private','',JSON_ARRAY(),JSON_OBJECT('fixture',true),NOW(3),NOW(3))`,
    [restricted,app,first.author])
  const image = uid()
  await db.execute(`INSERT INTO Media(id,appId,ownerId,hash,mime,size,attributes)
    SELECT ?,appId,?,hash,mime,size,attributes FROM Media WHERE id=?`, [image,first.author,media.id])
  await db.execute('INSERT INTO discover_media(id,app_id,discover_item_id,media_id,sort_order) VALUES(?,?,?,?,0)',
    [uid(),app,first.id,image])
  // 尚无公开候选时不生成空批次，内容开放后新账号当日即可看到推荐。
  assert.deepEqual(await get(b, feed), [])
  const emptyBatch = await one(db, 'SELECT moment_ids FROM doemet_daily_moments WHERE app_id=? AND user_id=?', [app, b.user.id])
  assert.equal(emptyBatch, undefined)
  await get(b, 'media/' + image + '/content', 404)
  const share = readFileSync(resolve(root,'scripts/share-moments.sql'), 'utf8')
  assert.equal((await db.query(share))[0].affectedRows, 9)
  assert.equal((await transaction(db, fillPresetProfiles)).length, 8)
  assert.equal((await db.query(share))[0].affectedRows, 0)
  assert.deepEqual(await transaction(db, fillPresetProfiles), [])
  const [people] = await db.execute(`SELECT u.id,u.displayName FROM User u WHERE u.appId=?
    AND u.attributes->>'$.fixture'='true' AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)`, [app])
  assert.equal(people.length, 12)
  assert.equal(people.filter(peer => peer.displayName === 'Luna').length, 2)
  for (const peer of people) {
    const p = await get(a, 'users/' + peer.id)
    for (const key of ['bio','interestIds','age','gender','languages','school','study','occupation','belief','askMe']) {
      assert.ok(p[key])
      assert.deepEqual(p[key], presetProfiles[p.displayName][key])
    }
    assert.ok(!p.birthday && !p.birthDate)
  }
  await get(b, 'discover/' + restricted, 404)
  assert.deepEqual(await get(b, 'media/' + image + '/content'), png)
  const profilePath = 'users/' + first.author
  const luna = await get(b, profilePath)
  assert.deepEqual(luna, await get(a, profilePath))
  assert.ok(!luna.profileOnly && !luna.request && !luna.birthday)
  assert.deepEqual([luna.age, luna.gender, luna.school, luna.study], [24, 'woman', 'Westmere College', 'Visual arts'])
  await db.execute(`UPDATE User SET attributes=JSON_SET(attributes,'$.showAge',false,'$.showSchool',false)
    WHERE appId=? AND id=?`, [app,first.author])
  assert.deepEqual(await transaction(db, fillPresetProfiles), [])
  const privateFields = await get(b, profilePath)
  assert.ok(!privateFields.age && !privateFields.school)
  await send(b, 'discover/' + first.id + '/reply', { requestId: uid(), body: 'Hi' }, 404)
  await send(b, 'conversations', { userId: first.author }, 403)

  // 跳过简介与兴趣的普通账号也有八条。并发打开首页不能重抽或绕过公开范围。
  const [today, again] = await Promise.all([get(b, feed), get(b, feed)])
  const ids = items => items.map(item => item.id)
  assert.equal(today.length, 8)
  assert.equal(today[0].dailyPosition, 1)
  assert.equal(new Set(ids(today)).size, 8)
  assert.equal(new Set(today.map(item => item.ownerId)).size, 8)
  assert.ok(today.every(item => item.ownerId !== b.user.id))
  assert.ok(today.every(item => !item.profileOnly && item.curated && item.dailyTotal === 8))
  assert.deepEqual(ids(today), ids(again))
  const introduction = { requestId: uid(), message: 'I love winter walks too.' }
  const pending = await send(a, profilePath + '/requests', introduction, 201)
  assert.equal((await get(a, profilePath)).request.message, introduction.message)
  const another = await get(a, feed)
  assert.notDeepEqual(ids(another), ids(today))
  assert.equal(another.length, 8)
  assert.ok(another.every(item => item.ownerId !== first.author))
  assert.ok(!(await get(b, profilePath)).request)
  // 今天的首张已展示。新增的双向申请、互关只能改变未浏览部分，不能把当前卡挪走。
  const incoming = another[1].ownerId
  const friend = another[2].ownerId
  const requestId = uid()
  await db.execute(`INSERT INTO connection_requests(id,app_id,sender_id,recipient_id,pending_key,message,updated_at)
    VALUES(?,?,?,?,?,'Hello!',NOW(3))`, [requestId,app,incoming,a.user.id,[incoming,a.user.id].sort().join(':')])
  const follows = [uid(), uid()]
  await db.execute(`INSERT INTO user_follows(id,app_id,follower_id,following_id) VALUES(?,?,?,?),(?,?,?,?)`,
    [follows[0],app,friend,a.user.id,follows[1],app,a.user.id,friend])
  const reordered = await get(a, feed)
  assert.equal(reordered[0].id, another[0].id)
  assert.deepEqual(ids(reordered).sort(), ids(another).sort())
  assert.equal(reordered.at(-1).ownerId, friend)
  assert.equal((await get(a, 'users/' + incoming)).request.incoming, true)
  assert.equal((await get(a, 'users/' + friend)).relationship, 'friends')
  await db.execute('DELETE FROM user_follows WHERE app_id=? AND id IN (?,?)', [app,...follows])
  await db.execute('DELETE FROM connection_requests WHERE app_id=? AND id=?', [app,requestId])
  await send(a, 'users/me/requests/' + pending.id + '/cancel')
  const next = item => send(b, 'discover/next', { currentId: item.id, resetsAt: item.resetsAt })
  for (let i = 0; i < 8; i++) {
    const [updated, duplicate] = await Promise.all([next(today[i]), next(today[i])])
    assert.deepEqual(ids(updated), ids(duplicate))
    if (i === 0) {
      // 看过第一条后补全资料，已跳过的动态不再出现，剩余顺序和换日时间不变。
      await api(b, 'PATCH', 'users/me', { bio: 'Photography', interestIds: ['photography'] })
      const resumed = await get(b, feed)
      assert.equal(resumed[0].dailyPosition, 2)
      assert.equal(resumed[0].resetsAt, today[0].resetsAt)
      assert.deepEqual(ids(resumed), ids(today.slice(1)))
    }
    assert.deepEqual(ids(await get(b, feed)), ids(today.slice(Math.min(i + 1, 7))))
    assert.equal(updated[0].dailyPosition, Math.min(i + 2, 8))
  }
  assert.deepEqual(ids(await get(a, feed)), ids(reordered))
  const request = await send(b, profilePath + '/requests', introduction, 201)
  assert.equal((await send(b, profilePath + '/requests', introduction)).id, request.id)
  const sent = (await get(b, profilePath)).request
  assert.equal(sent.incoming, false)
  assert.equal(sent.message, introduction.message)
  assert.ok((await get(b, 'users/me/requests')).some(item => item.id === request.id))
  await send(b, 'conversations', { userId: first.author }, 403)
  await send(b, 'users/me/requests/' + request.id + '/cancel')
  assert.ok((await get(b, profilePath)).requestRetryMs > 0)
  await send(b, profilePath + '/requests', { ...introduction, requestId: uid() }, 409)
  await db.execute('UPDATE doemet_daily_moments SET resets_at=0 WHERE app_id=? AND user_id=?', [app,b.user.id])
  const tomorrow = await next({ ...today[7], resetsAt: 1 })
  assert.equal(tomorrow[0].dailyPosition, 1)
  assert.equal(tomorrow.length, 8)
  assert.ok(tomorrow.every(item => item.ownerId !== first.author))
  // 收藏可包含自己的动态。隐藏只影响本人的可见列表，不取消收藏或推进每日推荐。
  const mine = await get(b, 'discover?scope=mine')
  const ownId = mine[0].id
  // 模拟旧批次混入本人的动态。翻页应剔除本人，同时保留下一张有效卡和原进度。
  assert.ok(mine.every(item => item.ownerId === b.user.id))
  assert.ok(tomorrow.every(item => item.ownerId !== b.user.id))
  await db.execute('UPDATE doemet_daily_moments SET moment_ids=? WHERE app_id=? AND user_id=?',
    [JSON.stringify([ownId, ...ids(tomorrow)]), app, b.user.id])
  const repaired = await next({ id: ownId, resetsAt: tomorrow[0].resetsAt })
  assert.deepEqual(ids(repaired), ids(tomorrow))
  assert.equal(repaired[0].dailyPosition, 1)
  assert.equal(repaired[0].dailyTotal, 8)
  assert.deepEqual(ids(await get(b, feed)), ids(tomorrow))
  const otherId = tomorrow[0].id
  const saved = 'discover?scope=saved'
  const progress = 'SELECT current_index,moment_ids,resets_at FROM doemet_daily_moments WHERE app_id=? AND user_id=?'
  const before = await one(db, progress, [app, b.user.id])
  await api(b, 'PUT', 'discover/' + ownId + '/favorite', {})
  const changed = await api(b, 'PUT', 'discover/' + ownId, { body: 'Updated without advancing recommendations' })
  assert.equal(changed.saved, true)
  await api(b, 'PUT', 'discover/' + otherId + '/favorite', {})
  await api(a, 'PUT', 'discover/' + otherId + '/favorite', {})
  assert.deepEqual(ids(await get(b, saved)).sort(), [ownId, otherId].sort())
  await api(b, 'PUT', 'discover/' + otherId + '/hide', {})
  assert.deepEqual(ids(await get(b, saved)), [ownId])
  assert.deepEqual(ids(await get(a, saved)), [otherId])
  assert.deepEqual(ids(await get(b, 'discover?scope=mine')), ids(mine))
  assert.ok(await one(db, 'SELECT id FROM discover_favorites WHERE app_id=? AND user_id=? AND discover_item_id=?',
    [app, b.user.id, otherId]))
  assert.deepEqual(await one(db, progress, [app, b.user.id]), before)
  assert.equal((await get(b, feed))[0].id, tomorrow[1].id)
  const peer = tomorrow[1].ownerId
  await api(b, 'PUT', 'users/' + peer + '/block', {})
  const visible = await get(b, feed)
  assert.ok(visible.every(item => item.ownerId !== peer && item.dailyTotal === visible.length))
  await api(b, 'DELETE', 'users/' + peer + '/block')
  assert.deepEqual(ids(await get(b, feed)), ids(visible))
  assert.equal((await next(visible[0]))[0].dailyTotal, visible.length)
}

// 审核、公开与拉黑场景已验收完成。在独立验收库中加入仅指定账号可见的内容。
async function checkPreviewContent({ db, app, a, b, c, api, get, send, largePhoto, source, published }) {
  const owner = a.user.id
  const author = await one(db, `SELECT id FROM User WHERE appId=? AND displayName='Moss'
    AND attributes->>'$.fixture'='true' AND externalId IS NULL`, [app])
  const bottle = uid()
  const pending = uid()
  const moment = uid()
  const bottlePhoto = uid()
  const momentPhoto = uid()
  // 文件字节可以相同，授权按媒体记录判断。先让可见账号读图，再检查缓存不会泄露图片。
  for (const [image, userId] of [[bottlePhoto, author.id], [momentPhoto, owner]]) {
    await db.execute(`INSERT INTO Media(id,appId,ownerId,hash,mime,size,attributes)
      SELECT ?,appId,?,hash,mime,size,JSON_OBJECT('fixture',true) FROM Media WHERE id=?`,
      [image, userId, largePhoto.id])
  }
  await db.execute(`INSERT INTO doemet_bottles(id,app_id,user_id,request_id,topic,body,paper,media_id,status)
    VALUES(?,?,?,?,'Nature','A walk','classic',?,'preview'),
          (?,?,?,?,'Books','A book','classic',NULL,'preview_pending')`,
    [bottle, app, author.id, uid(), bottlePhoto, pending, app, owner, uid()])
  await get(a, 'bottles/' + bottle, 404)
  await db.execute(`INSERT INTO doemet_actions(app_id,user_id,action_type,ref_id,target_id)
    VALUES(?,?,'bottlePreview',?,?)`, [app, owner, bottle, bottle])
  const shelf = await get(a, 'bottles')
  assert.equal(shelf.find(item => item.id === bottle)?.status, 'published')
  assert.ok(!shelf.some(item => item.id === pending))
  assert.equal((await get(a, 'bottles/' + bottle)).status, 'published')
  const report = { targetType: 'bottle', targetId: bottle, reason: 'test' }
  await send(a, 'reports', report, 201)
  await send(b, 'reports', report, 404)
  const ordinary = await get(b, 'bottles')
  assert.ok(ordinary.some(item => item.id === published && item.status === 'published'))
  assert.ok(!ordinary.some(item => item.id === bottle || item.id === pending))
  await get(b, 'bottles/' + bottle, 404)

  const own = await get(a, 'bottles?scope=mine')
  assert.equal(own.find(item => item.id === pending)?.status, 'pending')
  assert.equal((await get(a, 'bottles/' + pending + '?scope=mine')).status, 'pending')
  await get(a, 'bottles/' + pending, 404)
  await get(b, 'bottles/' + pending + '?scope=mine', 404)
  await api(a, 'DELETE', 'bottles/' + pending + '?status=pending')
  await get(a, 'bottles/' + pending + '?scope=mine', 404)

  // 展示瓶在提交失败时保留。真实提交后，回执、个人列表和详情都必须指向新正文。
  const preview = uid()
  await db.execute(`INSERT INTO doemet_bottles(id,app_id,user_id,request_id,topic,body,paper,status)
    VALUES(?,?,?,?,'Books','Old preview','classic','preview_pending')`, [preview, app, owner, uid()])
  const draft = { requestId: uid(), body: '落日与海 🌊\nمرحبا يا صديقي', topic: 'Books', confirmPublic: true }
  await send(a, 'bottles', { ...draft, confirmPublic: false }, 422)
  assert.equal((await get(a, 'bottles/' + preview + '?scope=mine')).body, 'Old preview')
  const created = await send(a, 'bottles', draft, 201)
  assert.notEqual(created.id, preview)
  assert.equal((await send(a, 'bottles', draft)).id, created.id)
  await send(a, 'bottles', { ...draft, requestId: uid(), body: 'Another' }, 409)
  await get(a, 'bottles/' + preview + '?scope=mine', 404)
  await get(b, 'bottles/' + created.id, 404)
  const waiting = (await get(a, 'bottles?scope=mine')).filter(item => item.status === 'pending')
  assert.deepEqual(waiting.map(item => item.id), [created.id])
  assert.equal(waiting[0].body, draft.body)
  assert.equal((await get(a, 'bottles/' + created.id + '?scope=mine')).body, draft.body)
  await api(a, 'DELETE', 'bottles/' + created.id + '?status=pending')

  await db.execute(`INSERT INTO discover_items(id,app_id,external_id,owner_id,kind,title,description,tags,attributes,published_at,updated_at)
    VALUES(?,?,?,?,'moment','An afternoon','',JSON_ARRAY(),JSON_OBJECT('fixture',true,'previewFor',?),NOW(3),NOW(3))`,
    [moment, app, uid(), owner, owner])
  await db.execute('INSERT INTO discover_media(id,app_id,discover_item_id,media_id,sort_order) VALUES(?,?,?,?,0)',
    [uid(), app, moment, momentPhoto])
  assert.ok((await get(a, 'discover?scope=mine')).some(item => item.id === moment))
  assert.equal((await get(a, 'discover/' + moment)).mediaId, momentPhoto)
  for (const image of [bottlePhoto, momentPhoto]) {
    const media = 'media/' + image
    assert.equal((await get(a, media)).id, image)
    assert.deepEqual(await get(a, media + '/content'), source)
    for (const size of ['thumb', 'card']) {
      const data = await get(a, media + '/content?size=' + size)
      assert.ok(Buffer.isBuffer(data) && data.length > 0)
    }
  }
  // 同样带有预置标记的第二个账号也不能读取他人专属内容。
  await db.execute("UPDATE User SET attributes=JSON_SET(attributes,'$.fixture',true) WHERE appId=? AND id=?", [app, c.user.id])
  try {
    await get(c, 'bottles/' + bottle, 404)
    for (const viewer of [b, c]) {
      await get(viewer, 'discover/' + moment, 404)
      for (const image of [bottlePhoto, momentPhoto]) {
        for (const suffix of ['', '/content', '/content?size=thumb', '/content?size=card'])
          await get(viewer, 'media/' + image + suffix, 404)
      }
    }
  } finally {
    await db.execute("UPDATE User SET attributes=JSON_REMOVE(attributes,'$.fixture') WHERE appId=? AND id=?", [app, c.user.id])
  }
}

async function checkAdmin(base, env, id) {
  const url = base + '/admin'
  const login = await fetch(url + '/login')
  const nonce = login.headers.get('set-cookie').split(';')[0]
  const html = await login.text()
  const input = (text, name) => text.match(new RegExp('name="' + name + '" value="([^"]+)"'))?.[1]
  const form = (path, cookie, values) =>
    fetch(url + path, {
      method: 'POST',
      headers: { cookie, origin: base },
      body: new URLSearchParams(values),
      redirect: 'manual'
    })
  const credentials = { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD, csrf: input(html, 'csrf') }
  assert.equal((await form('/login', nonce, { ...credentials, csrf: 'bad' })).status, 403)
  const success = await form('/login', nonce, credentials)
  assert.equal(success.status, 303)
  const cookie = success.headers
    .getSetCookie()
    .find((value) => value.startsWith('sid='))
    .split(';')[0]
  const page = await fetch(url + '/dashboard', { headers: { cookie } })
  assert.equal(page.status, 200)
  const text = await page.text()
  assert.ok(text.includes('&lt;script&gt;safe&lt;/script&gt;') && !text.includes('<script>safe</script>'))
  const values = {}
  for (const key of ['csrf', 'version', 'appId', 'revision']) values[key] = input(text, key)
  const review = { ...values, action: 'published', id }
  assert.equal((await form('/manage/bottles', cookie, review)).status, 303)
  assert.equal((await form('/manage/bottles', cookie, review)).status, 409)
  assert.equal((await form('/manage/settings', cookie, { ...values, action: 'off' })).status, 303)
  assert.equal((await form('/manage/settings', cookie, { ...values, action: 'on' })).status, 409)
  assert.equal((await form('/logout', cookie, values)).status, 303)
  assert.equal((await fetch(url + '/dashboard', { headers: { cookie }, redirect: 'manual' })).status, 302)
}
