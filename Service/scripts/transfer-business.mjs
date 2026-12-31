import mysql from 'mysql2/promise'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { config, digest } from '../src/core.mjs'
import { production } from '../src/production.mjs'

// 仅允许从开发库一次性导入空的正式业务表。排除平台配置、管理员、会话、登录日志和支付记录。
const tables = [
  'User', 'Identity', 'SignupProfile', 'MediaBlob', 'Media',
  'user_follows', 'user_blocks', 'connection_requests', 'conversations', 'conversation_members',
  'direct_messages', 'discover_items', 'discover_media', 'discover_favorites', 'doemet_actions',
  'doemet_letters', 'doemet_papers', 'doemet_drafts', 'doemet_replies', 'doemet_bottles',
  'doemet_live', 'doemet_live_views', 'doemet_live_chat', 'doemet_live_members', 'doemet_plaza', 'notifications', 'Ticket'
]
const importing = process.argv[2] === 'import'
if (importing !== Boolean(production) || !['export', 'import'].includes(process.argv[2])) {
  throw new Error('操作方向与数据库环境不匹配')
}
if (!importing && process.stdout.isTTY) throw new Error('不能将业务数据输出到终端')
const db = await mysql.createConnection({ ...config(), dateStrings: true, jsonStrings: true })
const read = async (table) => (await db.query('SELECT * FROM ??', [table]))[0]
const fingerprint = rows => rows.map(row => digest(JSON.stringify(row))).sort().join('')

try {
  await db.query('START TRANSACTION WITH CONSISTENT SNAPSHOT')
  const apps = await read('App')
  assert.equal(apps.length, 1)
  assert.equal(apps[0].publicId, '83293368')
  const appId = apps[0].id
  if (!importing) {
    const data = {}
    for (const table of tables) data[table] = await read(table)
    process.stdout.write(JSON.stringify({ appId, data }))
  } else {
    const source = JSON.parse(readFileSync(0, 'utf8'), (_, value) => {
      if (value?.type === 'Buffer' && Array.isArray(value.data)) return Buffer.from(value.data)
      return value
    })
    assert.deepEqual(Object.keys(source.data), tables)
    assert.ok(source.data.Identity.some(row => row.subject === 'doemet@gmail.com'))
    for (const table of tables) {
      const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM ??', [table])
      if (total !== 0) throw new Error(table + ' 已有记录，停止迁移')
    }
    for (const table of tables) {
      for (const row of source.data[table]) {
        for (const key of ['appId', 'app_id']) {
          if (!Object.hasOwn(row, key)) continue
          if (row[key] !== source.appId) throw new Error('记录属于其他应用')
          row[key] = appId
        }
        // 头像和媒体归属互为外键，先插入用户和媒体，再恢复头像引用。
        const record = table === 'User' ? { ...row, avatarId: null } : row
        await db.query('INSERT INTO ?? SET ?', [table, record])
      }
    }
    for (const user of source.data.User) {
      if (user.avatarId) await db.execute(
        'UPDATE User SET avatarId=?,updatedAt=? WHERE appId=? AND id=?',
        [user.avatarId, user.updatedAt, appId, user.id]
      )
    }
    for (const table of tables) {
      const target = await read(table)
      if (fingerprint(target) !== fingerprint(source.data[table])) throw new Error(table + ' 内容核对失败')
      if (target.length) console.log(table, target.length)
    }
  }
  await db.commit()
} catch (error) {
  await db.rollback()
  // 数据库报错可能包含身份字段，标准错误仅保留类型和核对结果。
  console.error('迁移中止', error.code || error.message)
  process.exitCode = 1
} finally {
  await db.end()
}
