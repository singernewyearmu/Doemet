import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createRequire } from 'node:module'
import { lookupService, serviceHost } from './service-host.js'

// 使用 Service 已安装的 WebSocket 客户端，让实时联调沿用代理的域名解析策略。
const { WebSocket } = createRequire(new URL('../../Service/package.json', import.meta.url))('ws')

// 只允许按两个固定入口访问正式环境。登录前先核对应用、环境和代理边界。
globalThis.__DOEMET_BACKEND__ = 'production'
const session = new Map()
globalThis.sessionStorage = {
  getItem: key => session.get(key) ?? null,
  setItem: (key, value) => session.set(key, value),
  removeItem: key => session.delete(key)
}
const { api, authenticate, logout, restore, user } = await import('../src/services/api.js')
const base = process.argv.includes('--preview') ? 'http://127.0.0.1:4173/' : 'http://127.0.0.1:5173/'
const network = globalThis.fetch
const headers = { 'X-Doemet-Client': 'h5', 'X-Doemet-Environment': 'production' }
const bootstrap = await network(base + 'api/v2/bootstrap', {
  headers,
  redirect: 'error'
})
const app = (await bootstrap.json()).data
assert.equal(app.publicId, '83293368')
assert.equal(app.environment, 'production')
for (const invalid of [{}, { ...headers, Origin: 'https://example.org' }, { ...headers, 'X-Doemet-Environment': 'local' }]) {
  const blocked = await network(base + 'api/v2/bootstrap', { headers: invalid, redirect: 'error' })
  assert.equal(blocked.status, 403)
}
console.log(base, '已连接 Doemet 正式服务，跨站及跨环境请求已拦截。')

// 只在本机 Node 进程里读取指定账号，构建产物不包含凭据。
const project = readFileSync(new URL('../../AGENTS.md', import.meta.url), 'utf8')
const email = project.match(/固定测试账号：\*\*\s*([^\s]+)/)[1]
const password = project.match(/固定测试初始密码：\*\*\s*([0-9]+)/)[1]
globalThis.fetch = (path, options) => {
  const url = new URL(path, base)
  assert.equal(url.origin, new URL(base).origin)
  return network(url, options)
}
const signal = new AbortController().signal
try {
  const deviceId = 'h5-check-' + crypto.randomUUID()
  await authenticate('login', { email, password, deviceId }, signal)
  const id = user.value.id
  await restore(signal)
  assert.equal(user.value.id, id)
  const paths = [
    'discover?scope=all',
    'discover?scope=mine',
    'discover?scope=saved',
    'letters?box=inbox',
    'letters?box=travelling',
    'bottles',
    'users/me/friends',
    'users/me/requests',
    'wallet/products',
    'letters/cities',
    'live',
    'plaza',
    'letters?box=saved',
    'letters?box=sent',
    'bottles?scope=mine',
    'reports',
    'users/me/blocked',
    'wallet/transactions',
    'drafts',
    'conversations',
    'notifications'
  ]
  const lists = await Promise.all(paths.map((path) => api(path)))
  assert.ok(lists.every(Array.isArray))
  assert.equal(lists[8].length, 7)
  const internal = /"(fixture|handoff|sample_for)"\s*:|Local test profile/i
  assert.ok(!internal.test(JSON.stringify([user.value, lists])), '接口返回了内部展示标识')
  const wallet = await api('wallet')
  assert.equal(wallet.currency, 'COIN')
  assert.ok(Number(wallet.balance) >= 0)
  assert.equal(user.value.canRequestDeletion, true)
  const threads = lists[19]
  assert.ok(threads.length >= 2)
  let direct = 0
  for (const thread of threads) {
    const history = await api('conversations/' + thread.id + '/messages')
    direct += history.length
  }
  assert.ok(direct >= 2)
  const grant = await api('realtime/ticket', { body: { deviceId } })
  assert.equal(grant.path, '/api/v2/realtime')
  const socket = new WebSocket('wss://' + serviceHost + grant.path, 'rt.' + grant.ticket, {
    lookup: lookupService,
    handshakeTimeout: 10000
  })
  try {
    const [event] = await once(socket, 'message', { signal: AbortSignal.timeout(12000) })
    assert.equal(typeof JSON.parse(event.toString()).data.direct, 'number')
  } finally {
    socket.close()
  }
  console.log('已核对会话', threads.length, '历史私信', direct, '实时未读数推送正常。')
  for (const mediaId of [user.value.avatarId, user.value.attributes.coverId]) {
    if (mediaId) assert.ok((await api('media/' + mediaId + '/content', { binary: true })).size)
  }
  const rooms = lists[10].filter((room) => room.coverId && room.hostId !== id)
  assert.ok(rooms.length > 0)
  let messages = 0
  for (const room of rooms) {
    const path = 'live/' + room.id
    const visitId = crypto.randomUUID()
    const state = await api(path + '/sync', { body: { visitId } })
    try {
      assert.equal(state.coverId, room.coverId)
      assert.ok((await api('media/' + state.coverId + '/content', { binary: true })).size)
      const history = await api('plaza?room=' + room.id)
      assert.ok(history.every((item, i) => !i || item.createdAt >= history[i - 1].createdAt))
      messages += history.length
    } finally {
      await api(path + '/control', { body: { action: 'leave', visitId } })
    }
  }
  console.log('已核对可见房间', rooms.length, '历史消息', messages)
  const config = await api('onboarding/config')
  assert.ok(Object.keys(config.interests).length)
  assert.equal(config.minInterests, 0)
  assert.equal(config.minDiscoveryInterests, 1)
  const rules = await api('letters/papers')
  assert.deepEqual(rules.limits, { pigeon: 500, bat: 280, letter: 5000, whisper: 120, bottle: 300 })
  assert.deepEqual(rules.prices, { pigeon: 10, bat: 10, letter: 0, whisper: 0, bottle: 0 })
  assert.equal(rules.price, 200)
  assert.ok(rules.topics.length)
  console.log('已核对注册、推荐、载体和信纸配置，当前可见动态', lists[0].length)
  const moments = lists[0].filter(item => item.mediaId && item.ownerId !== id)
  assert.ok(moments.length > 0)
  const person = await api('users/' + moments[0].ownerId)
  assert.equal(person.id, moments[0].ownerId)
  assert.ok(!Object.hasOwn(person, 'fixture'))
  for (const mediaId of new Set(moments.map(item => item.mediaId))) {
    const photo = await api('media/' + mediaId + '/content', { binary: true })
    assert.ok(photo.size && photo.type.startsWith('image/'))
  }
  const recipientId = lists[6][0].id
  for (const carrier of ['letter', 'whisper', 'pigeon', 'bat']) {
    const quote = await api('letters/quote', { body: { carrier, recipientId } })
    assert.equal(quote.expectedPrice, rules.prices[carrier])
    assert.ok(Date.parse(quote.arrivalAt) > Date.parse(quote.sentAt))
  }
  console.log('登录、资料恢复、', lists.length, '组列表、动态图片、钱包和四种点对点载体报价验证通过。')

  // 只操作本轮创建的私有草稿。即使某次请求在响应前中断，也能按版本清理。
  const draft = { id: crypto.randomUUID(), requestId: crypto.randomUUID(), carrier: 'letter', paper: 'classic', body: 'Hello' }
  const edited = { ...draft, previousId: draft.requestId, requestId: crypto.randomUUID(), body: 'Hello مرحبا' }
  try {
    for (const body of [draft, edited]) {
      await api('drafts', { method: 'PUT', body })
      const item = (await api('drafts')).find(row => row.id === draft.id)
      assert.equal(item?.requestId, body.requestId)
      assert.ok(item.body === body.body)
    }
  } finally {
    for (const item of [edited, draft]) await api('drafts/' + item.requestId, { method: 'DELETE' })
  }
  assert.ok(!(await api('drafts')).some(row => row.id === draft.id))
  console.log('私有草稿新增、修改、回读、删除通过，临时数据已清理。')
  const { accessToken } = JSON.parse(session.get('doemet.production.browser.session'))
  await logout(signal)
  const revoked = await network(base + 'api/v2/users/me', {
    headers: { ...headers, Authorization: 'Bearer ' + accessToken }, redirect: 'error'
  })
  assert.equal(revoked.status, 401)
} finally {
  if (user.value) await logout(signal)
  globalThis.fetch = network
}
assert.equal(user.value, null)
console.log('本次测试会话已退出。')
