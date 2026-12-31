import { readFileSync } from 'node:fs'
import { connect, digest, one, transaction, uid } from '../src/core.mjs'
import { mainId } from './app-config.mjs'
import { storeConnectionPhoto } from './connection-avatars.mjs'

// 保留完整清单以核对原消息的作者和正文。增删、重排清单都不能改变本批关闭范围。
export const liveRooms = JSON.parse(readFileSync(new URL('./live-rooms.json', import.meta.url), 'utf8'))
const retiredHosts = new Set(['June', 'Luna', 'Elliot', 'Cleo', 'Mia'])
const covers = new Map([
  ['Theo', '986873ca8fdf6376ef1877bb6c5ed45c55f6be16238acade61862ab9f35cd436'],
  ['Sofia', '7c6b586483dcb83e43f17b49fbaea2b53e8f2d2e9c875dac94f6b190e0f130f2'],
  ['River', 'b2c67695ce4a6eb145a3a3215d3972bd720894d9274d70155916187b9a31eb46']
])
export const activeRooms = liveRooms.filter(room => covers.has(room.host))

// 由调用方提供事务。关闭只写结束时间，保留房间、封面引用、成员与用户发言。
export async function syncActiveChats(db) {
  const changes = { endedRooms: 0, deletedMessages: 0, updatedCovers: 0 }
  for (const room of liveRooms) {
    if (!retiredHosts.has(room.host) && !covers.has(room.host)) continue
    const key = 'handoff:room:' + room.host
    const chat = await one(db, `SELECT c.app_id AS app,c.room_id AS id,c.host_id AS host,
        c.cover_id AS cover,l.ended_at AS ended
      FROM App a JOIN User u ON u.appId=a.id
      JOIN doemet_live_chat c ON c.app_id=u.appId AND c.host_id=u.id
      JOIN doemet_live l ON l.app_id=c.app_id AND l.id=c.room_id AND l.host_id=c.host_id
      WHERE a.publicId=? AND a.active=1 AND u.externalId=CAST(? AS BINARY)
        AND u.attributes->>'$.fixture'='true' AND u.attributes->>'$.handoff'='true'
        AND u.status='active' AND u.deleted_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)
        AND c.request_id=CAST(? AS BINARY) AND c.sample_for IS NOT NULL FOR UPDATE`,
      [mainId, 'handoff:' + room.host, key])
    if (!chat) continue

    if (retiredHosts.has(room.host)) {
      const [result] = await db.execute(`UPDATE doemet_live SET ended_at=NOW(3)
        WHERE app_id=? AND id=? AND host_id=? AND ended_at IS NULL`, [chat.app, chat.id, chat.host])
      changes.endedRooms += result.affectedRows
      // 请求编号由客户端提供，仅前缀或序号相同不足以证明是预置消息。
      for (const [index, [author, body]] of room.messages.slice(0, 8).entries()) {
        const [removed] = await db.execute(`DELETE p FROM doemet_plaza p
          JOIN User u ON u.appId=p.app_id AND u.id=p.author_id
          WHERE p.app_id=? AND p.room_id=? AND p.request_id=CAST(? AS BINARY)
            AND p.body=CAST(? AS BINARY) AND p.audio IS NULL AND p.mime IS NULL
            AND u.externalId=CAST(? AS BINARY)
            AND u.attributes->>'$.fixture'='true' AND u.attributes->>'$.handoff'='true'
            AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)`,
          [chat.app, chat.id, key + ':' + index, body, 'handoff:' + author])
        changes.deletedMessages += removed.affectedRows
      }
      continue
    }

    // 只替换最初复用的动态照片。曾经更新过的房间，即使手动改回原图也不再覆盖。
    if (chat.ended) continue
    const original = await one(db, `SELECT m.id FROM discover_items d
      JOIN discover_media dm ON dm.app_id=d.app_id AND dm.discover_item_id=d.id AND dm.sort_order=0
      JOIN Media m ON m.appId=d.app_id AND m.id=dm.media_id AND m.ownerId=d.owner_id
      WHERE d.app_id=? AND d.owner_id=? AND d.external_id=CAST(? AS BINARY)
        AND d.kind='moment' AND d.attributes->>'$.fixture'='true'
        AND m.id=? AND m.attributes->>'$.fixture'='true'
        AND NOT EXISTS (SELECT 1 FROM Media prior WHERE prior.appId=m.appId AND prior.ownerId=m.ownerId
          AND prior.attributes->>'$.liveCoverRoom'=? )`,
      [chat.app, chat.host, 'handoff:' + room.photo, chat.cover, chat.id])
    if (!original) continue
    const hash = covers.get(room.host)
    const data = readFileSync(new URL('./live-covers/' + room.host.toLowerCase() + '.webp', import.meta.url))
    if (digest(data) !== hash) throw new Error('房间封面校验失败 ' + room.host)
    await storeConnectionPhoto(db, chat.app, { hash, data })
    const mediaId = uid()
    await db.execute(`INSERT INTO Media(id,appId,ownerId,hash,mime,size,attributes)
      VALUES(?,?,?,?,'image/webp',?,JSON_OBJECT('fixture',true,'liveCoverRoom',?))`,
      [mediaId, chat.app, chat.host, hash, data.length, chat.id])
    const [result] = await db.execute(`UPDATE doemet_live_chat SET cover_id=?
      WHERE app_id=? AND room_id=? AND host_id=? AND cover_id=?`,
      [mediaId, chat.app, chat.id, chat.host, chat.cover])
    if (result.affectedRows !== 1) throw new Error('房间封面已变更 ' + room.host)
    changes.updatedCovers++
  }
  return changes
}

if (import.meta.main) {
  if (process.argv.length !== 3 || process.argv[2] !== '--apply') throw new Error('请显式指定 --apply 同步预置房间')
  const pool = connect()
  try {
    const changes = await transaction(pool, syncActiveChats)
    console.log(JSON.stringify(changes))
  } finally {
    await pool.end()
  }
}
