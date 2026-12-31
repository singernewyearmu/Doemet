import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseEnv } from 'node:util'
import { root, local } from '../src/core.mjs'

// 只对本机固定地址运行。凭据不进入 URL、日志或终端输出。
const base = 'http://127.0.0.1:3200'
const env = parseEnv(readFileSync(resolve(local, 'dev.env'), 'utf8'))
const account = readFileSync(resolve(root, '../AGENTS.md'), 'utf8')
const email = account.match(/固定测试账号：\*\*\s*([^\s]+)/)[1]
const password = account.match(/固定测试初始密码：\*\*\s*([0-9]+)/)[1]
const headers = { 'X-App-Id': env.APP_ID, 'X-App-Key': env.APP_KEY }
async function request(path, body) {
  const res = await fetch(base + '/api/v2/' + path, {
    redirect: 'error',
    signal: AbortSignal.timeout(6000),
    method: body ? 'POST' : 'GET',
    body: JSON.stringify(body),
    headers: body ? { ...headers, 'content-type': 'application/json' } : headers
  })
  assert.ok(res.ok, path + ' 请求失败，状态码 ' + res.status)
  return (await res.json()).data
}
const ready = await fetch(base + '/health/ready', { redirect: 'error' })
assert.equal((await ready.json()).database, 'admin_v2_dev')
assert.equal((await request('bootstrap')).publicId, env.APP_ID)
const login = await request('auth/login', { email, password, deviceId: 'local-smoke' })
headers.Authorization = 'Bearer ' + login.accessToken
try {
  assert.equal((await request('users/me')).id, login.user.id)
  const friends = await request('users/me/friends')
  const chats = await request('conversations')
  const products = await request('wallet/products')
  assert.equal(products.length, 7)
  if (friends.length) await request('letters/quote', { recipientId: friends[0].id, carrier: 'whisper' })
  console.log(
    '开发库登录和读取通过，好友',
    friends.length,
    '个，会话',
    chats.length,
    '个，商品',
    products.length,
    '项'
  )
} finally {
  await request('auth/logout', {})
}

const url = base + '/admin'
const loginPage = await fetch(url + '/login', { redirect: 'error' })
const nonce = loginPage.headers.get('set-cookie').split(';')[0]
const csrf = (await loginPage.text()).match(/name="csrf" value="([^"]+)"/)[1]
const signIn = await fetch(url + '/login', {
  method: 'POST',
  redirect: 'manual',
  headers: { cookie: nonce, origin: base },
  body: new URLSearchParams({ csrf, email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD })
})
assert.equal(signIn.status, 303)
const cookie = signIn.headers
  .getSetCookie()
  .find((value) => value.startsWith('sid='))
  .split(';')[0]
const page = await fetch(url + '/dashboard', { headers: { cookie }, redirect: 'error' })
const html = await page.text()
assert.ok(page.ok && html.includes(env.APP_ID) && html.includes('运营概览'))
const signOut = await fetch(url + '/logout', {
  method: 'POST',
  redirect: 'manual',
  headers: { cookie, origin: base },
  body: new URLSearchParams({ csrf: html.match(/name="csrf" value="([^"]+)"/)[1] })
})
assert.equal(signOut.status, 303)
console.log('管理员登录、仪表盘和安全退出通过')
