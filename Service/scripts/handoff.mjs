import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { one, digest, uid, root } from '../src/core.mjs'
import { startMysql } from './mysql.mjs'
import { importPlazaHistory } from './world-plaza.mjs'
import { fillConnectionAvatars } from './connection-avatars.mjs'
import { fillPresetProfiles } from './preset-profiles.mjs'
import { activeRooms, liveRooms, syncActiveChats } from './active-chats.mjs'
import { syncMomentPhotos } from './moment-photos.mjs'

// 交接包动态按清单开放，联系人和私信仍按原账号隔离。
const db = await startMysql()
try {
  await db.query('USE admin_v2_dev')
  await db.query(readFileSync(resolve(root, 'scripts/doemet.sql'), 'utf8'))
  await db.query(readFileSync(resolve(root, 'scripts/share-community.sql'), 'utf8'))
  const current = await one(
    db,
    `SELECT u.appId AS app,u.id FROM User u JOIN App a ON a.id=u.appId JOIN Identity i ON i.appId=a.id AND i.userId=u.id WHERE a.publicId='83293368' AND JSON_EXTRACT(u.attributes,'$.fixture')=true AND i.provider='email' LIMIT 1`
  )
  if (!current) throw new Error('未找到指定账号')
  const { app, id: me } = current
  const directory = resolve(root, '../Doemet开发交接包/素材')
  const assets = JSON.parse(readFileSync(resolve(directory, 'manifest.json'))).assets
  const moments = JSON.parse(readFileSync(resolve(root, 'scripts/moments.json')))
  await db.beginTransaction()
  await db.execute('SELECT id FROM User WHERE appId=? AND id=? FOR UPDATE', [app, me])
  for (const entry of moments) {
    const key = 'handoff:' + entry.photo
    if (await one(db, 'SELECT id FROM discover_items WHERE app_id=? AND external_id=?', [app, key])) continue
    const file = assets.find((a) => a.file.endsWith('/' + entry.photo + '.avif'))
    const data = readFileSync(resolve(directory, file.file))
    if (digest(data) !== file.sha256) throw new Error('素材校验失败')
    const userKey = 'handoff:' + entry.name
    let author = await one(db, 'SELECT id FROM User WHERE appId=? AND externalId=?', [app, userKey])
    if (!author) {
      author = { id: uid() }
      await db.execute(
        `INSERT INTO User(id,appId,externalId,displayName,bio,attributes,updatedAt) VALUES (?,?,?,?,?,?,NOW(3))`,
        [
          author.id,
          app,
          userKey,
          entry.name,
          entry.bio,
          JSON.stringify({
            fixture: true,
            handoff: true,
            interestIds: entry.interests,
            occupation: entry.occupation,
            languages: entry.languages,
            belief: entry.outlook,
            askMe: entry.conversation,
            cityId: 'tokyo',
            timeZone: 'Asia/Tokyo'
          })
        ]
      )
    }
    const media = uid(),
      moment = uid()
    await db.execute(
      'INSERT INTO MediaBlob(appId,hash,data) VALUES (?,?,?) ON DUPLICATE KEY UPDATE hash=hash',
      [app, file.sha256, data]
    )
    await db.execute(
      "INSERT INTO Media(id,appId,ownerId,hash,mime,size,attributes) VALUES (?,?,?,?,'image/avif',?,JSON_OBJECT('fixture',true))",
      [media, app, author.id, file.sha256, data.length]
    )
    await db.execute('UPDATE User SET avatarId=COALESCE(avatarId,?) WHERE id=? AND appId=?', [
      media,
      author.id,
      app
    ])
    await db.execute(
      `INSERT INTO discover_items(id,app_id,external_id,owner_id,kind,title,description,tags,attributes,published_at,updated_at) VALUES (?,?,?,?,'moment',?,?,?,JSON_OBJECT('fixture',true),NOW(3)-INTERVAL ? MINUTE,NOW(3))`,
      [
        moment,
        app,
        key,
        author.id,
        entry.title,
        entry.title,
        JSON.stringify(entry.tags),
        moments.indexOf(entry)
      ]
    )
    await db.execute(
      'INSERT INTO discover_media(id,app_id,discover_item_id,media_id,sort_order) VALUES (?,?,?,?,0)',
      [uid(), app, moment, media]
    )
    if (entry.name === 'June') {
      await db.execute(
        `INSERT INTO doemet_letters(id,app_id,sender_id,recipient_id,request_id,digest,carrier,body,media_id,paper,cost,zone,status,sent_at,arrival_at)
    VALUES (?,?,?,?,'fixture:june',?,'pigeon',?,?,'classic',0,'Asia/Tokyo','arrived',NOW(3)-INTERVAL 2 DAY,NOW(3)-INTERVAL 1 DAY)`,
        [
          uid(),
          app,
          author.id,
          me,
          digest(key),
          'A little sunshine from my side of the world.\nWhat made you smile today?\n— June',
          media
        ]
      )
    }
  }
  // 只替换初始化脚本写入的旧简介。已编辑的简介、头像和封面不覆盖。
  await db.execute(
    `UPDATE User SET bio=IF(id=?,?,'') WHERE appId=? AND attributes->>'$.fixture'='true'
     AND externalId IS NULL AND BINARY bio=BINARY ?`,
    [me, 'Collecting little moments and stories along the way.', app, 'Local test profile']
  )
  const profile = await one(db, 'SELECT avatarId,attributes FROM User WHERE appId=? AND id=?', [app, me])
  // 为账号单独建立媒体归属，复用服务器已有的图片字节，不依赖其他作者的访问权限。
  for (const [role, photo] of [
    ['avatar', 'portrait-river-winter'],
    ['cover', 'scene-moss-sledding']
  ]) {
    if (role === 'avatar' && profile.avatarId) continue
    if (role === 'cover' && profile.attributes.coverId) continue
    const existing = await one(
      db,
      "SELECT id FROM Media WHERE appId=? AND ownerId=? AND attributes->>'$.profileRole'=?",
      [app, me, role]
    )
    if (existing) continue
    const media = uid()
    const [result] = await db.execute(
      `INSERT INTO Media(id,appId,ownerId,hash,mime,size,attributes)
       SELECT ?,m.appId,?,m.hash,m.mime,m.size,JSON_OBJECT('profileRole',?)
       FROM discover_items d JOIN discover_media dm ON dm.app_id=d.app_id AND dm.discover_item_id=d.id
       JOIN Media m ON m.appId=d.app_id AND m.id=dm.media_id
       WHERE d.app_id=? AND d.external_id=? AND m.deletedAt IS NULL AND m.status='active' LIMIT 1`,
      [media, me, role, app, 'handoff:' + photo]
    )
    if (!result.affectedRows) continue
    if (role === 'avatar')
      await db.execute('UPDATE User SET avatarId=? WHERE appId=? AND id=?', [media, app, me])
    else
      await db.execute("UPDATE User SET attributes=JSON_SET(attributes,'$.coverId',?) WHERE appId=? AND id=?", [
        media,
        app,
        me
      ])
  }

  // 只创建保留的房间，历史消息仍需要完整的跨房作者映射。
  const actors = new Map()
  for (const room of liveRooms) {
    const actor = await one(
      db,
      `SELECT u.id,m.media_id AS coverId FROM User u
      JOIN discover_items d ON d.app_id=u.appId AND d.owner_id=u.id
      JOIN discover_media m ON m.app_id=d.app_id AND m.discover_item_id=d.id
      WHERE u.appId=? AND u.externalId=? AND d.external_id=?
        AND u.attributes->>'$.fixture'='true' AND u.attributes->>'$.handoff'='true'
        AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)`,
      [app, 'handoff:' + room.host, 'handoff:' + room.photo]
    )
    if (!actor) throw new Error('缺少房间封面 ' + room.host)
    actors.set(room.host, actor)
  }
  for (const [index, room] of activeRooms.entries()) {
    const host = actors.get(room.host)
    const key = 'handoff:room:' + room.host
    if (
      await one(db, 'SELECT room_id FROM doemet_live_chat WHERE app_id=? AND host_id=? AND request_id=?', [
        app,
        host.id,
        key
      ])
    )
      continue
    const roomId = uid()
    await db.execute(
      'INSERT INTO doemet_live(id,app_id,host_id,title,started_at) VALUES(?,?,?,?,NOW(3)-INTERVAL ? MINUTE)',
      [roomId, app, host.id, room.title, 60 + index]
    )
    await db.execute(
      'INSERT INTO doemet_live_chat(room_id,app_id,host_id,cover_id,request_id,sample_for,public_since) VALUES(?,?,?,?,?,?,NOW(3))',
      [roomId, app, host.id, host.coverId, key, me]
    )
    for (const [offset, [name, body]] of room.messages.entries()) {
      await db.execute(
        `INSERT INTO doemet_plaza(id,app_id,author_id,room_id,request_id,body,created_at)
        VALUES(?,?,?,?,?,?,NOW(3)-INTERVAL ? MINUTE)`,
        [uid(), app, actors.get(name).id, roomId, key + ':' + offset, body, room.messages.length - offset]
      )
    }
  }
  await syncActiveChats(db)
  await importPlazaHistory(db)
  await fillConnectionAvatars(db, { apply: true })
  await db.query(readFileSync(resolve(root, 'scripts/share-moments.sql'), 'utf8'))
  await fillPresetProfiles(db)
  // 先完成原始头像、信件及独立房间封面的关联，再单独更换公开动态的照片。
  await syncMomentPhotos(db)
  await db.commit()
  console.log('开发库已同步交接包内容，重复执行不会覆盖已有数据。')
} catch (error) {
  await db.rollback()
  console.error(error.code || error.message, error.sqlMessage?.slice(0, 140))
  process.exitCode = 1
} finally {
  await db.end()
}
