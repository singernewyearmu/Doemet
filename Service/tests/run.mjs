import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import assert from 'node:assert/strict'
import { root, local } from '../src/core.mjs'
import { buildServer } from '../src/server.mjs'
import { startMysql } from '../scripts/mysql.mjs'

const db = await startMysql()
await db.end()
const testServer = await buildServer(true)
try {
  const base = await testServer.listen({ host: '127.0.0.1', port: 33990 })
  const ready = await fetch(base + '/health/ready')
  assert.equal((await ready.json()).database, 'admin_v2_test')
  const credentials = parseEnv(readFileSync(resolve(local, 'demo/demo.env'), 'utf8'))
  for (const args of [[], ['--race']]) {
    const result = await promisify(execFile)(process.execPath, ['tests/acceptance.mjs', ...args], {
      cwd: root,
      env: { ...credentials, BASE_URL: base + '/api/v2/' },
      timeout: 60000
    })
    console.log(result.stdout.trim())
  }
} finally {
  await testServer.close()
}

const { checkDoemet } = await import('./doemet.mjs')
await checkDoemet()
