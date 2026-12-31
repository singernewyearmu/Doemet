import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import Fastify from 'fastify'
import { iosClientRoutes } from '../src/ios-client.mjs'

// 只推进这个测试进程中的时钟，不更改设备、数据库和线上会话时间。
test('一次性挑战在 90 秒后失效，30 分钟后可用原安装密钥再次接入', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const server = Fastify()
  t.after(() => server.close())
  const db = { execute: async () => [[{ id: 'doemet' }]] }
  const validate = iosClientRoutes(server, db)
  const headers = { 'x-app-id': '83293368' }
  const keys = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
  const publicKey = keys.publicKey.export({ format: 'der', type: 'spki' }).toString('base64')
  async function issue(delay = 0) {
    const response = await server.inject({
      method: 'POST', url: '/api/v2/auth/ios/challenge', headers, payload: { publicKey }
    })
    assert.equal(response.statusCode, 200)
    const { challenge } = response.json().data
    const proof = Buffer.from('doemet.ios.v1:83293368:' + challenge)
    const signature = sign('sha256', proof, keys.privateKey).toString('base64')
    t.mock.timers.tick(delay)
    return server.inject({
      method: 'POST', url: '/api/v2/auth/ios/session', headers, payload: { challenge, signature }
    })
  }
  assert.equal((await issue(90000)).statusCode, 403)
  const first = (await issue()).json().data.clientToken
  t.mock.timers.tick(1799999)
  assert.equal(validate('83293368', first), 'doemet')
  t.mock.timers.tick(1)
  assert.throws(() => validate('83293368', first), { statusCode: 403, reason: 'CLIENT_SESSION_EXPIRED' })
  const second = (await issue()).json().data.clientToken
  assert.ok(second !== first)
  assert.equal(validate('83293368', second), 'doemet')
})
