import assert from 'node:assert/strict'
import { connect, one, rows, transaction } from '../src/core.mjs'
import { mainId } from './app-config.mjs'
import { readConnectionPhoto, setConnectionAvatar } from './connection-avatars.mjs'

const batch = 'letters-20261228-v1'
// 旧批次已完成的头像交给素材同步脚本处理，避免误判为用户自行换图。
const previousPortraits = new Map([
  ['Samira', 'f8ccc5e46b7a1e8f059a8a64de1d147aeefa5a6e5f973d2ff3fc3abe6409b987'],
  ['Liam Carter', 'beb9f2cc969196d8c9d5886900f34eb2ea68b35498d01c4660a06302c3ec0a43']
])

// 只升级已布置过本批内容的两个角色，不重新布置账号，也不要求用户保留好友关系。
export async function updatePenpalPortraits(db, expectedId, apply = false) {
  const owner = await one(db, `SELECT u.appId,u.id FROM App a
    JOIN Identity i ON i.appId=a.id AND i.provider='email' AND i.subject='doemet@gmail.com'
    JOIN User u ON u.appId=a.id AND u.id=i.userId
    JOIN doemet_actions d ON d.app_id=a.id AND d.user_id=u.id AND d.target_id=u.id
      AND d.action_type='accountLayout' AND d.ref_id=?
    WHERE a.publicId=? AND a.active=1 AND u.status='active' AND u.deleted_at IS NULL
      AND u.attributes->>'$.fixture'='true' AND u.attributes->>'$.handoff' IS NULL FOR UPDATE`,
    [batch, mainId])
  assert.ok(owner && owner.id === expectedId, '固定账号或布置批次与备份不一致')
  const { appId, id } = owner
  const peers = await rows(db, `SELECT u.id,u.displayName,u.avatarId,u.externalId,m.hash,
      m.attributes->>'$.profileRole' AS profileRole,m.attributes->>'$.batch' AS mediaBatch
    FROM User u
    JOIN Media m ON m.appId=u.appId AND m.id=u.avatarId AND m.ownerId=u.id
    JOIN MediaBlob b ON b.appId=m.appId AND b.hash=m.hash AND LENGTH(b.data)=m.size AND SHA2(b.data,256)=m.hash
    WHERE u.appId=? AND u.status='active' AND u.deleted_at IS NULL AND COALESCE(u.avatar_url,'')=''
      AND m.status='active' AND m.deletedAt IS NULL AND m.mime='image/webp'
      AND m.attributes->>'$.fixture'='true' AND u.attributes->>'$.fixture'='true'
      AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)
      AND (
        (u.displayName='Samira' AND u.externalId=? AND u.attributes->>'$.handoff'='true'
          AND EXISTS (SELECT 1 FROM doemet_letters l WHERE l.app_id=u.appId
            AND l.sender_id=u.id AND l.recipient_id=? AND l.request_id=?))
        OR
        (u.displayName='Liam Carter' AND u.externalId IS NULL AND u.attributes->>'$.handoff' IS NULL
          AND EXISTS (SELECT 1 FROM SignupProfile p WHERE p.appId=u.appId AND p.userId=u.id
            AND p.draft->>'$.displayName'=u.displayName)
          AND EXISTS (SELECT 1 FROM conversations c JOIN direct_messages d
            ON d.app_id=c.app_id AND d.conversation_id=c.id
            WHERE c.app_id=u.appId AND c.external_id=CONCAT('direct:',LEAST(?,u.id),':',GREATEST(?,u.id))
              AND c.attributes->>'$.fixture'='true' AND c.deleted_at IS NULL
              AND d.attributes->>'$.fixture'='true' AND d.sender_id=u.id AND d.deleted_at IS NULL))
      ) ORDER BY u.id FOR UPDATE`, [appId, batch + ':samira', id, batch + ':letter:1', id, id])
  const byName = new Map(peers.map(peer => [peer.displayName, peer]))
  assert.ok(peers.length === 2 && byName.has('Liam Carter') && byName.get('Samira')?.externalId === batch + ':samira',
    '未唯一匹配两位预置笔友及其头像，停止更新')

  // 两人均核验通过后再写入。预演只读，不创建任何媒体记录。
  const changes = []
  for (const peer of peers) {
    const photo = readConnectionPhoto(peer.displayName)
    if (peer.profileRole === 'avatar' && (peer.hash === photo.hash || peer.hash === previousPortraits.get(peer.displayName))) continue
    const samira = peer.displayName === 'Samira'
    const original = readConnectionPhoto(samira ? 'campfire' : 'sky')
    const marked = samira ? peer.mediaBatch === batch : peer.profileRole === 'avatar'
    assert.ok(marked && peer.hash === original.hash, peer.displayName + ' 的头像已变更，保留现有头像')
    changes.push({
      name: peer.displayName, userId: peer.id, previousAvatarId: peer.avatarId,
      previousHash: peer.hash, nextHash: photo.hash
    })
  }
  if (apply) {
    for (const change of changes) {
      const peer = byName.get(change.name)
      change.nextAvatarId = await setConnectionAvatar(db, appId, peer, readConnectionPhoto(change.name))
    }
  }
  return { appId, ownerId: id, batch, apply, count: changes.length, changes }
}

if (import.meta.main) {
  const [mode, expectedId] = process.argv.slice(2)
  if (process.argv.length !== 4 || !['--dry-run', '--apply'].includes(mode) || !expectedId)
    throw new Error('请指定 --dry-run 或 --apply，并传入备份中的固定账号编号')
  const pool = connect()
  try {
    const result = await transaction(pool, db => updatePenpalPortraits(db, expectedId, mode === '--apply'))
    console.log(JSON.stringify(result))
  } catch (error) {
    console.error('笔友头像更新失败', error.code === 'ERR_ASSERTION' ? error.message : error.code || error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}
