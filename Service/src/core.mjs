import { randomBytes, randomUUID, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseEnv } from 'node:util'
import mysql from 'mysql2/promise'
import { production } from './production.mjs'

export const root = resolve(import.meta.dirname, '..')
export const local = resolve(root, '.local')
export const socketPath = resolve(local, 'db.sock')
export const uid = randomUUID
export const token = () => randomBytes(32).toString('base64url')
export const digest = (value) => createHash('sha256').update(value).digest('hex')
const derive = promisify(scrypt)

export async function hashPassword(value, salt = token()) {
  const hash = await derive(value, salt, 64)
  return salt + ':' + hash.toString('hex')
}

export async function verifyPassword(value, saved) {
  const actual = Buffer.from(await hashPassword(value, saved?.split(':')[0] || token()))
  const expected = Buffer.from(saved || '')
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export function fail(status, code, message) {
  throw Object.assign(new Error(message), { statusCode: status, reason: code })
}

export function field(value, max, required = true) {
  if (value == null && !required) return ''
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) {
    fail(422, 'VALIDATION_ERROR', '请检查输入内容和长度')
  }
  return value.trim()
}

export function config(test = false) {
  if (production) {
    if (test) throw new Error('禁止在生产环境使用验收库')
    return production.database
  }
  const name = test ? 'test' : 'dev'
  const env = parseEnv(readFileSync(resolve(local, name + '.env'), 'utf8'))
  return {
    socketPath,
    user: 'admin_v2_' + name,
    database: 'admin_v2_' + name,
    password: env.DB_PASSWORD,
    timezone: 'Z',
    charset: 'utf8mb4'
  }
}

export function connect(test = false) {
  return mysql.createPool({ ...config(test), connectionLimit: 10, connectTimeout: 4000 })
}

export async function rows(db, sql, args = []) {
  const [result] = await db.execute(sql, args)
  return result
}

export async function one(db, sql, args = []) {
  return (await rows(db, sql, args))[0]
}

// 只有公开选集的作者可收到申请。仅在广场或直播出现的导入作者仍只展示资料。
export async function communityAuthor(db, app, author, viewer) {
  return one(db, `SELECT 1 AS canRequest FROM discover_items d
    WHERE d.app_id=? AND d.owner_id=? AND d.kind='moment' AND d.status='published'
      AND d.deleted_at IS NULL AND d.attributes->>'$.curated'='true' AND d.attributes->'$.previewFor' IS NULL
    UNION ALL SELECT 0 FROM doemet_live_chat c JOIN doemet_live l ON l.id=c.room_id
    WHERE c.app_id=? AND c.host_id=? AND c.public_since IS NOT NULL AND l.ended_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM doemet_live_members m WHERE m.room_id=c.room_id AND m.user_id=? AND m.banned=1)
    UNION ALL SELECT 0 FROM doemet_plaza p
    WHERE p.app_id=? AND p.author_id=? AND p.room_id='world' AND p.hidden_at IS NULL
      AND p.request_id LIKE 'handoff:world:%'
    ORDER BY canRequest DESC LIMIT 1`,
    [app, author, app, author, viewer, app, author])
}

// 一次操作只使用一条连接。允许重试的事务内不能发送推送或调用外部支付。
export async function transaction(pool, work) {
  for (let attempt = 0; ; attempt++) {
    const db = await pool.getConnection()
    try {
      await db.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED')
      await db.beginTransaction()
      const output = await work(db)
      await db.commit()
      return output
    } catch (error) {
      await db.rollback()
      if (attempt >= 2 || !['ER_LOCK_DEADLOCK', 'ER_LOCK_WAIT_TIMEOUT'].includes(error.code)) throw error
    } finally {
      db.release()
    }
  }
}

export async function lockUsers(db, app, ids) {
  const ordered = [...new Set(ids)].sort()
  for (const id of ordered) {
    if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) fail(422, 'INVALID_USER', '用户编号无效')
    const user = await one(
      db,
      "SELECT id FROM User WHERE appId=? AND id=? AND status='active' AND deleted_at IS NULL FOR UPDATE",
      [app, id]
    )
    if (!user) fail(404, 'USER_UNAVAILABLE', '用户不可用')
  }
}

export async function relationship(db, app, me, peer) {
  const blocked = await one(
    db,
    'SELECT id FROM user_blocks WHERE app_id=? AND ((blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?))',
    [app, me, peer, peer, me]
  )
  if (blocked) return 'blocked'
  const edges = await rows(
    db,
    'SELECT follower_id FROM user_follows WHERE app_id=? AND ((follower_id=? AND following_id=?) OR (follower_id=? AND following_id=?))',
    [app, me, peer, peer, me]
  )
  if (edges.length === 2) return 'friends'
  const chat = await one(
    db,
    `SELECT id FROM conversations WHERE app_id=? AND external_id=?
    AND deleted_at IS NULL AND JSON_EXTRACT(attributes,'$.replyConnected')=true`,
    [app, 'direct:' + [me, peer].sort().join(':')]
  )
  if (chat) return 'connected'
  if (edges.length === 0) return 'none'
  return edges[0].follower_id === me ? 'following' : 'follower'
}

export async function requireFriends(db, app, me, peer) {
  if (me === peer || !['friends', 'connected'].includes(await relationship(db, app, me, peer))) {
    fail(403, 'CONTACT_DENIED', '当前不能联系该用户')
  }
}

export async function checkSchema(db, database) {
  const [[info]] = await db.query(`SELECT DATABASE() AS db,
    (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name NOT LIKE 'doemet%') AS tablesCount,
    (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name NOT LIKE 'doemet%') AS cols,
    (SELECT COUNT(DISTINCT table_name,index_name) FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name NOT LIKE 'doemet%') AS indexesCount,
    (SELECT COUNT(*) FROM information_schema.referential_constraints WHERE constraint_schema=DATABASE() AND table_name NOT LIKE 'doemet%') AS fks,
    (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='notifications' AND column_name='dismissed_at') AS lastChange`)
  if (
    info.db !== database ||
    info.tablesCount !== 87 ||
    info.cols !== 796 ||
    info.indexesCount !== 342 ||
    info.fks !== 188 ||
    info.lastChange !== 1
  ) {
    throw new Error('Admin V2 结构与手册基线不一致 ' + JSON.stringify(info))
  }
  return info
}
