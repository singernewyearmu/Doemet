import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { parseEnv } from 'node:util'
import { mainId, seedDoemet } from './fixtures.mjs'
import { startMysql } from './mysql.mjs'
import { local, root, token, checkSchema, one } from '../src/core.mjs'

const db = await startMysql(true)
const demoDir = resolve(local, 'demo')
async function initialize(name) {
  const database = 'admin_v2_' + name
  const path = resolve(local, name + '.env')
  if (!existsSync(path)) {
    const lines = ['DB_PASSWORD=' + token()]
    if (name === 'dev')
      lines.push(
        'APP_ID=' + mainId,
        'APP_KEY=v2_' + token(),
        'ADMIN_EMAIL=admin@doemet.test',
        'ADMIN_PASSWORD=' + token()
      )
    writeFileSync(path, lines.join('\n') + '\n', { flag: 'wx', mode: 0o600 })
  }
  const env = parseEnv(readFileSync(path, 'utf8'))
  await db.query('CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci', [database])
  await db.query('USE ??', [database])
  const tables = await db.query('SHOW TABLES')
  if (tables[0].length === 0) {
    const folder = resolve(root, 'prisma/migrations')
    for (const dir of readdirSync(folder)
      .filter((s) => /^\d+_/.test(s))
      .sort()) {
      await db.query(readFileSync(resolve(folder, dir, 'migration.sql'), 'utf8'))
    }
  }
  // 非空库只核对结构，不重建表或伪造 Prisma 历史。
  const schema = await checkSchema(db, database)
  console.log(
    database,
    schema.tablesCount,
    '张基础表，',
    schema.cols,
    '列，',
    schema.indexesCount,
    '索引，',
    schema.fks,
    '外键'
  )
  await db.query("CREATE USER IF NOT EXISTS ?@'localhost' IDENTIFIED BY ?", [database, env.DB_PASSWORD])
  await db.query("GRANT SELECT,INSERT,UPDATE,DELETE ON ??.* TO ?@'localhost'", [database, database])
  return env
}

try {
  await initialize('test')
  if (!existsSync(demoDir)) execFileSync(process.execPath, [resolve(root, 'tests/seed.mjs'), demoDir])
  if (!(await one(db, 'SELECT id FROM App LIMIT 1'))) {
    await db.query(readFileSync(resolve(demoDir, 'seed.sql'), 'utf8'))
  }
  const env = await initialize('dev')
  await db.query(readFileSync(resolve(root, 'scripts/doemet.sql'), 'utf8'))
  await db.query(readFileSync(resolve(root, 'scripts/live-pause.sql'), 'utf8'))
  await seedDoemet(db, env)
  console.log('本地初始化完成，管理登录与应用凭据保存在 Service/.local/dev.env')
} finally {
  await db.end()
}
