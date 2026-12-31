import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { productionConfig } from '../src/production.mjs'

const env = {
  NODE_ENV: 'production',
  PUBLIC_ORIGIN: 'https://clientbackend.doemetbright.online',
  HOST: '127.0.0.1',
  PORT: '3286',
  DATABASE_URL: 'mysql://admin_v2_prod:' + randomBytes(32).toString('hex') + '@127.0.0.1/admin_v2_prod',
  DB_SOCKET: '/run/doemet-db/mysql.sock'
}

test('正式环境使用专属数据库、套接字和 HTTPS 域名', () => {
  const config = productionConfig(env)
  assert.equal(config.database.socketPath, env.DB_SOCKET)
  assert.equal(config.database.database, 'admin_v2_prod')
  assert.equal(config.database.user, 'admin_v2_prod')
  assert.equal(config.origin, env.PUBLIC_ORIGIN)
  assert.equal(config.port, 3286)
})

test('拒绝开发库、验收库、远端数据库、明文来源和外网监听', () => {
  for (const override of [
    { DATABASE_URL: undefined },
    { DATABASE_URL: env.DATABASE_URL.replace('/admin_v2_prod', '/admin_v2_dev') },
    { DATABASE_URL: env.DATABASE_URL.replaceAll('admin_v2_prod', 'admin_v2_test') },
    { DATABASE_URL: env.DATABASE_URL.replace('127.0.0.1', 'db.invalid') },
    { DATABASE_URL: env.DATABASE_URL.replace('admin_v2_prod:', 'root:') },
    { PUBLIC_ORIGIN: env.PUBLIC_ORIGIN.replace('https:', 'http:') },
    { HOST: '0.0.0.0' },
    { PORT: '443' }
  ]) {
    assert.throws(() => productionConfig({ ...env, ...override }))
  }
})

test('正式入口禁止验收连接和开发用户导入，不需要连接真实数据库', () => {
  // 在独立进程中读取生产环境变量，避免影响开发库回归测试。
  execFileSync(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict'
    import { buildServer } from './src/server.mjs'
    import { config } from './src/core.mjs'
    import { seedDoemet } from './scripts/fixtures.mjs'
    assert.throws(() => config(true), /禁止在生产环境/)
    await assert.rejects(buildServer(true), /禁止传入测试连接/)
    await assert.rejects(buildServer(false, {}), /禁止传入测试连接/)
    await assert.rejects(seedDoemet(null, {}), /禁止在生产库/)
  `], { env, cwd: new URL('../', import.meta.url) })
})
