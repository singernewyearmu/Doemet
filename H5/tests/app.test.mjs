import { test } from 'node:test'
import assert from 'node:assert/strict'
import { api, authenticate, clearSession, hasSession, restore, sessionExpired, user } from '../src/services/api.js'
import { matchesAgreement, consent, setConsent } from '../src/services/consent.js'

function memoryStore() {
  const map = new Map()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => map.delete(key)
  }
}
globalThis.localStorage = memoryStore()
globalThis.sessionStorage = memoryStore()
const ok = (data) => Response.json({ data })
const expired = () => Response.json({ error: { code: 'UNAUTHORIZED' } }, { status: 401 })
const signal = new AbortController().signal

test('同意记录可撤回，旧版本和缺少隐私确认均不放行', () => {
  setConsent(true)
  const record = JSON.parse(localStorage.getItem('doemet.consent'))
  assert.equal(matchesAgreement(record), true)
  assert.equal(matchesAgreement({ ...record, version: 'old' }), false)
  assert.equal(matchesAgreement({ ...record, privacy: false }), false)
  setConsent(false)
  assert.equal(consent.value, false)
  assert.equal(localStorage.getItem('doemet.consent'), null)
})

test('登录失败不会创建账号，也不会存储密码', async (t) => {
  const paths = []
  t.mock.method(globalThis, 'fetch', async (path) => {
    paths.push(path)
    return Response.json({ error: { code: 'INVALID_CREDENTIALS' } }, { status: 401 })
  })
  await assert.rejects(authenticate('login', { email: 'unknown@example.test', password: 'test-only' }, signal), {
    code: 'INVALID_CREDENTIALS'
  })
  assert.deepEqual(paths, ['./api/v2/auth/login'])
  assert.equal(hasSession(), false)
})

test('浏览器不发送应用密钥，并发过期只轮换一次令牌', async (t) => {
  let refreshes = 0
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    assert.equal(options.headers['X-App-Key'], undefined)
    assert.equal(options.headers['X-Doemet-Client'], 'h5')
    if (path.endsWith('/auth/login'))
      return ok({ user: { id: 'fixture' }, accessToken: 'first', refreshToken: 'refresh' })
    if (path.endsWith('/auth/refresh')) {
      refreshes++
      return ok({ accessToken: 'second', refreshToken: 'renewed' })
    }
    if (options.headers.Authorization === 'Bearer first') return expired()
    assert.equal(options.headers.Authorization, 'Bearer second')
    return ok({ id: 'fixture', displayName: 'Tester' })
  })
  await authenticate('login', { password: 'never-store' }, signal)
  assert.ok(!sessionStorage.getItem('doemet.browser.session').includes('never-store'))
  await Promise.all([restore(signal), api('users/me'), api('users/me')])
  assert.equal(refreshes, 1)
  assert.equal(user.value.displayName, 'Tester')
  clearSession()
})

test('刷新失败清除失效会话，未发起重复提交', async (t) => {
  let count = 0
  t.mock.method(globalThis, 'fetch', async (path) => {
    count++
    if (path.endsWith('/auth/login'))
      return ok({ user: { id: 'sample' }, accessToken: 'old', refreshToken: 'expired' })
    return expired()
  })
  await authenticate('login', {}, signal)
  await assert.rejects(api('letters', { body: { requestId: 'sample' } }), { status: 401 })
  assert.equal(count, 3)
  assert.equal(hasSession(), false)
  assert.equal(user.value, null)
})

test('其他设备登录后并发请求只提示一次，不续期也不重发操作', async (t) => {
  const paths = []
  const alerts = []
  const onExpired = event => alerts.push(event.detail)
  sessionExpired.addEventListener('expired', onExpired)
  t.after(() => sessionExpired.removeEventListener('expired', onExpired))
  t.mock.method(globalThis, 'fetch', async (path) => {
    paths.push(path)
    if (path.endsWith('/auth/login')) return ok({ user: { id: 'reader' }, accessToken: 'first', refreshToken: 'old' })
    return Response.json({ error: { code: 'SESSION_REPLACED' } }, { status: 401 })
  })
  await authenticate('login', {}, signal)
  const failed = await Promise.allSettled([api('session'), api('letters', { body: {} })])
  assert.ok(failed.every(result => result.reason?.code === 'SESSION_REPLACED'))
  assert.equal(paths.length, 3)
  assert.equal(hasSession(), false)
  assert.equal(sessionStorage.getItem('doemet.browser.session'), null)
  assert.equal(alerts.length, 1)
  assert.match(alerts[0], /another device/)
})

test('同账号重新登录后，旧设备迟到的失效响应不能清除新登录', async (t) => {
  let finish
  t.mock.method(globalThis, 'fetch', async path => {
    if (path.endsWith('/auth/login')) return ok({ user: { id: 'reader' }, accessToken: 'access', refreshToken: 'refresh' })
    return new Promise(resolve => { finish = resolve })
  })
  await authenticate('login', {}, signal)
  const previous = api('session')
  await authenticate('login', {}, signal)
  finish(Response.json({ error: { code: 'SESSION_REPLACED' } }, { status: 401 }))
  await assert.rejects(previous, { status: 401 })
  assert.equal(hasSession(), true)
  clearSession()
})
