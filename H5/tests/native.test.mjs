import { test } from 'node:test'
import assert from 'node:assert/strict'

// 模拟器集成测试另行验证真实 WKWebView、Keychain 与正式服务。
const calls = []
let finish
globalThis.location = { protocol: 'doemet:', host: 'app' }
globalThis.webkit = {
  messageHandlers: {
    doemet: {
      async postMessage(message) {
        calls.push(message)
        if (message.action === 'cancel') return {}
        if (message.action === 'apple.signIn') {
          if (message.payload.purpose === 'login') return { status: 200, data: { registrationRequired: true } }
          if (message.payload.adultConfirmed) return { status: 201, data: { user: { id: 'apple-id' } } }
          return { status: 422, code: 'AGE_REQUIRED' }
        }
        if (message.action === 'session.current') return { userId: '123' }
        switch (message.payload.path) {
          case 'auth/login': return { status: 200, data: { user: { id: '123' } } }
          case 'users/me': return { status: 200, data: { id: '123', displayName: 'Name' } }
          case 'media/id/content': return { status: 200, mime: 'image/png', file: 'AQID' }
          case 'slow': return new Promise(resolve => { finish = resolve })
          default: return { status: 401, code: 'UNAUTHORIZED' }
        }
      }
    }
  }
}
const { api, authenticate, hasSession, user, restore, appleAccount, clearSession } = await import('../src/services/api.js')

test('Apple 首次授权必须确认注册，取消或未确认成年不能创建会话', async () => {
  const signal = new AbortController().signal
  const pending = await appleAccount('login', signal)
  assert.ok(pending.registrationRequired)
  assert.equal(hasSession(), false)
  await assert.rejects(appleAccount('register', signal), { code: 'AGE_REQUIRED' })
  assert.equal(hasSession(), false)
  await appleAccount('register', signal, true)
  assert.equal(user.value.id, 'apple-id')
  assert.equal(hasSession(), true)
  clearSession()
})

test('原生登录、恢复和凭据失效不读写浏览器令牌', async () => {
  let writes = 0
  globalThis.sessionStorage = { setItem() { writes++ } }
  const signal = new AbortController().signal
  await authenticate('login', {}, signal)
  assert.ok(hasSession())
  await restore(signal)
  assert.equal(user.value.displayName, 'Name')
  assert.equal(writes, 0)
  await assert.rejects(api('restricted'), { status: 401 })
  assert.equal(hasSession(), false)
})

test('原生二进制响应按原类型还原，取消指向原请求编号', async () => {
  const image = await api('media/id/content', { binary: true })
  assert.equal(image.size, 3)
  assert.equal(image.type, 'image/png')
  const controller = new AbortController()
  const pending = api('slow', { signal: controller.signal })
  const id = calls.at(-1).id
  controller.abort()
  assert.deepEqual(calls.at(-1), { action: 'cancel', id })
  finish({ status: 200 })
  await assert.rejects(pending, { name: 'AbortError' })
})
