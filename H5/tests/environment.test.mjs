import { test } from 'node:test'
import assert from 'node:assert/strict'
import dns from 'node:dns'
import { promisify } from 'node:util'
import { lookupService, serviceHost } from '../scripts/service-host.js'

test('仅正式域名的系统解析失败时重查 A 记录，失败不改连其他地址', async t => {
  const lookup = promisify(lookupService)
  const missing = Object.assign(new Error('系统解析失败'), { code: 'ENOTFOUND' })
  t.mock.method(dns, 'lookup', (host, options, done) => done(missing))
  const resolve = t.mock.method(dns, 'resolve4', (host, done) => done(null, ['192.0.2.1']))
  assert.equal(await lookup(serviceHost, {}), '192.0.2.1')
  assert.deepEqual(await lookup(serviceHost, { all: true }), [{ address: '192.0.2.1', family: 4 }])
  await assert.rejects(lookup('example.org', {}), missing)
  await assert.rejects(lookup(serviceHost, { family: 6 }), missing)
  assert.equal(resolve.mock.callCount(), 2)
  resolve.mock.mockImplementation((host, done) => done(missing))
  await assert.rejects(lookup(serviceHost, {}), missing)
})

test('正式 H5 不复用本机登录，不上传本机草稿和隐藏信件', async t => {
  globalThis.__DOEMET_BACKEND__ = 'production'
  const session = new Map([['doemet.browser.session', JSON.stringify({
    accessToken: 'local-access', refreshToken: 'local-refresh', userId: 'same-id'
  })]])
  globalThis.sessionStorage = {
    getItem: key => session.get(key) ?? null,
    setItem: (key, value) => session.set(key, value),
    removeItem: key => session.delete(key)
  }
  const { api, authenticate, clearSession, hasSession, storagePrefix } = await import('../src/services/api.js')
  const { blank, queueDraft, syncDrafts, syncHiddenLetters } = await import('../src/services/drafts.js')
  const local = { ...blank(), body: '本机草稿' }
  const store = {
    'doemet.hidden.same-id.letter': '1',
    'doemet.draft.same-id': JSON.stringify(local),
    ['doemet.drafts.same-id.' + local.id]: JSON.stringify(local)
  }
  globalThis.localStorage = Object.defineProperties(store, {
    getItem: { value: key => store[key] ?? null },
    setItem: { value: (key, value) => { store[key] = value } },
    removeItem: { value: key => delete store[key] }
  })
  assert.equal(storagePrefix, 'doemet.production.')
  assert.equal(hasSession(), false)
  const requests = []
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    assert.equal(options.headers['X-Doemet-Environment'], 'production')
    assert.equal(options.headers['X-App-Key'], undefined)
    requests.push(path)
    if (path.endsWith('auth/login')) {
      return Response.json({ data: { user: { id: 'same-id' }, accessToken: 'access', refreshToken: 'refresh' } })
    }
    assert.equal(options.headers.Authorization, 'Bearer access')
    if (path.endsWith('drafts')) assert.equal(JSON.parse(options.body).body, '新草稿')
    return Response.json({ data: {} })
  })
  const signal = new AbortController().signal
  await authenticate('login', {}, signal)
  assert.equal(session.has('doemet.production.browser.session'), true)
  await syncDrafts()
  await syncHiddenLetters(signal)
  assert.deepEqual(requests, ['./api/v2/auth/login'])
  queueDraft({ ...blank(), body: '新草稿' })
  await syncDrafts()
  assert.equal(requests.at(-1), './api/v2/drafts')
  assert.equal(Object.keys(store).length, 3)
  assert.ok(Object.keys(store).every(key => !key.startsWith(storagePrefix)))
  await api('users/me')
  clearSession()
  assert.equal(session.has('doemet.production.browser.session'), false)
  assert.equal(session.has('doemet.browser.session'), true)
})
