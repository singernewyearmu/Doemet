import { readFileSync } from 'node:fs'
import { connect, digest, one, rows, transaction, uid } from '../src/core.mjs'
import { mainId } from './app-config.mjs'

// 营火和星空保留为通信照片，头像与历史信件、漂流瓶分别维护。
const campfire = ['community-campfire.webp', 'a27751cd982c4f6494cef57045dcc3921c765a8478d1144e6d7fb9e955117df9']
const pictures = new Map([
  ['Moss', ['scene-moss-sledding.webp', '0229b0500a9ba460ee8f6f2c007976b4d6169ec73acb11e46317e0704cc5d2c2']],
  ['Luna', ['portrait-luna-winter.webp', '54bfcdb683ca8c3c7492594f7e4c0ede85c0707739c02b471e7aaf1e0036aaee']],
  ['Nora Ellis', ['portrait-nora-ellis.webp', '5a0e03c8103bba21c168fc6de188200aedc183346feca805105f305c97f90b71']],
  ['Liam Carter', ['portrait-liam-carter.webp', 'c9f62e5f79a89c01f7fc4de1210b77ebedb9e3e0e8d5465f374174448593540e']],
  ['Samira', ['portrait-samira.webp', 'a4c11d813fe2d112ff9eadbb32ab441ffd7e93a3632e3c8019a061e19f9c0aea']],
  ['campfire', campfire],
  ['sky', ['discovery-sky.webp', 'b7dd217c3b439cb0f09d38a298b641b7173531ba3e215b404d2a6cd3d0e8b266']]
])

export function readConnectionPhoto(key) {
  if (!pictures.has(key)) throw new Error('缺少指定的联系人素材')
  const [file, hash] = pictures.get(key)
  const data = readFileSync(new URL('./connection-avatars/' + file, import.meta.url))
  if (digest(data) !== hash) throw new Error('联系人素材校验失败')
  return { data, hash, mime: 'image/webp', size: data.length }
}

export async function storeConnectionPhoto(db, appId, { hash, data }) {
  await db.execute('INSERT INTO MediaBlob(appId,hash,data) VALUES(?,?,?) ON DUPLICATE KEY UPDATE hash=hash',
    [appId, hash, data])
  const valid = await one(db, 'SELECT 1 FROM MediaBlob WHERE appId=? AND hash=? AND SHA2(data,256)=hash', [appId, hash])
  if (!valid) throw new Error('数据库中的联系人素材校验失败')
}

// 调用方在事务中核对并锁定预置角色。每次换图创建独立媒体，保留原头像供还原。
export async function setConnectionAvatar(db, appId, peer, photo) {
  await storeConnectionPhoto(db, appId, photo)
  const media = uid()
  await db.execute(`INSERT INTO Media(id,appId,ownerId,hash,mime,size,attributes)
    VALUES(?,?,?,?,?,?,JSON_OBJECT('fixture',true,'profileRole','avatar'))`,
    [media, appId, peer.id, photo.hash, photo.mime, photo.size])
  const [result] = await db.execute(`UPDATE User SET avatarId=? WHERE appId=? AND id=?
    AND avatarId <=> ? AND COALESCE(avatar_url,'')='' AND status='active' AND deleted_at IS NULL
    AND attributes->>'$.fixture'='true'
    AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=? AND i.userId=?)`,
    [media, appId, peer.id, peer.avatarId ?? null, appId, peer.id])
  if (result.affectedRows !== 1) throw new Error('联系人头像或身份已变更，取消本次写入')
  return media
}

// 预置联系人的身份核对共用于补图和批次换图，避免两处选择不同的人。
export async function connectionPeers(db, appId, id) {
  return rows(db, `SELECT u.id,u.displayName,u.avatarId,u.avatar_url FROM User u
    JOIN SignupProfile p ON p.appId=u.appId AND p.userId=u.id AND p.draft->>'$.displayName'=u.displayName
    WHERE u.appId=? AND u.status='active' AND u.deleted_at IS NULL AND u.externalId IS NULL
      AND u.attributes->>'$.fixture'='true' AND u.attributes->>'$.handoff' IS NULL
      AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)
      AND (
        (u.displayName IN ('Nora Ellis','Liam Carter') AND EXISTS (
          SELECT 1 FROM conversations c JOIN direct_messages d ON d.app_id=c.app_id AND d.conversation_id=c.id
          WHERE c.app_id=u.appId AND c.external_id=CONCAT('direct:',LEAST(?,u.id),':',GREATEST(?,u.id))
            AND c.attributes->>'$.fixture'='true' AND d.attributes->>'$.fixture'='true' AND d.sender_id=u.id))
        OR EXISTS (SELECT 1 FROM connection_requests r WHERE r.app_id=u.appId
          AND r.message='Hello from a fellow reader.' AND (
            (u.displayName='Moss' AND r.sender_id=u.id AND r.recipient_id=?)
            OR (u.displayName='Luna' AND r.sender_id=? AND r.recipient_id=u.id)))
      ) ORDER BY u.id FOR UPDATE`, [appId, id, id, id, id])
}

// 由调用方提供事务。只认固定账号初始关系中的无登录身份资料，不按昵称匹配真实用户。
export async function fillConnectionAvatars(db, { apply = false } = {}) {
  const owner = await one(db, `SELECT u.appId,u.id FROM App a
    JOIN Identity i ON i.appId=a.id AND i.provider='email' AND i.subject='doemet@gmail.com'
    JOIN User u ON u.appId=a.id AND u.id=i.userId
    WHERE a.publicId=? AND a.active=1 AND u.attributes->>'$.fixture'='true'
      AND u.status='active' AND u.deleted_at IS NULL`, [mainId])
  if (!owner) return []

  const { appId, id } = owner
  const peers = await connectionPeers(db, appId, id)

  const missing = []
  const seen = new Set()
  for (const peer of peers) {
    const name = peer.displayName
    if (seen.has(name)) throw new Error('预置联系人身份不明确')
    seen.add(name)
    if (peer.avatarId !== null || peer.avatar_url) continue
    const photo = readConnectionPhoto(name)
    missing.push(name)
    if (apply) await setConnectionAvatar(db, appId, peer, photo)
  }
  return missing
}

if (import.meta.main) {
  const mode = process.argv[2] ?? '--dry-run'
  if (process.argv.length > 3 || !['--dry-run', '--apply'].includes(mode))
    throw new Error('请使用 --dry-run 核对或 --apply 补齐头像')
  const apply = mode === '--apply'
  const pool = connect()
  try {
    const names = await transaction(pool, db => fillConnectionAvatars(db, { apply }))
    console.log(apply ? '已补齐头像' : '待补齐头像', names.length, names.join('、'))
  } catch (error) {
    // 数据库异常可能带有媒体字节或身份字段，日志只记录错误类型。
    console.error('联系人头像处理失败', error.code || error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}
