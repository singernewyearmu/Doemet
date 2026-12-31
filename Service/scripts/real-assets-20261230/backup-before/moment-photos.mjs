import { readFileSync } from 'node:fs'
import { connect, digest, one, transaction, uid } from '../src/core.mjs'
import { mainId } from './app-config.mjs'
import { storeConnectionPhoto } from './connection-avatars.mjs'

// 交接包素材清单中九张原始 AVIF 的 SHA-256。正式环境无需携带交接包。
const originals = new Map([
  ['portrait-luna-winter', '3775134d474c41db9ca668a6db90c7a2def54731bff61bd51e5102d072881da0'],
  ['scene-moss-sledding', '13098f92cf9f54d8708c69f64e065fb624b5bbba6cbb34010781bd89c54cf66a'],
  ['portrait-elliot-snow-forest', '7b131a530bb7ebf0ee851af7da1d13099dbdc8fdc4b9548624d3af2c336731bb'],
  ['portrait-june-sunshine', '6f4830b39f478ff8317725c65ce31a6d61ef510e6d73cdaebf8b073db183c299'],
  ['portrait-theo-everyday', '23d20e59b51f2aba8cf488f5741c7f8720f8959c3734d0fc05da4929b2f84b9d'],
  ['portrait-sofia-snow-day', 'ca4e60e18ab0c56641927ce81ab709b4f4e10ac67f4e0b4b4c609869af9f4de2'],
  ['portrait-cleo-city-walk', '14c9bf47a711478759d18cbecda752fc94590e50a2d05c2e9a607925a3553012'],
  ['portrait-mia-vintage', 'e66b381d4ebdc05f7402f771615798367b311e8333c9ac529da9be7c958ea29e'],
  ['portrait-river-winter', 'b21b33b8e75a53013985af3ac626bc2f524736ef6b80fb2e24991f03ef4e8e05']
])

// 由调用方提供事务。旧媒体可能仍被头像、信件或房间引用，只替换动态自己的附件关联。
export async function syncMomentPhotos(db) {
  const moments = JSON.parse(readFileSync(new URL('./moments.json', import.meta.url), 'utf8'))
  const hashes = JSON.parse(readFileSync(new URL('./moment-photos/hashes.json', import.meta.url), 'utf8'))
  let updated = 0
  for (const { name, photo } of moments) {
    const original = originals.get(photo)
    if (!original) continue
    const current = await one(db, `SELECT d.app_id AS app,d.id AS moment,d.owner_id AS owner,
        dm.id AS attachment,dm.media_id AS media
      FROM App a JOIN User u ON u.appId=a.id
      JOIN discover_items d ON d.app_id=u.appId AND d.owner_id=u.id
      JOIN discover_media dm ON dm.app_id=d.app_id AND dm.discover_item_id=d.id
      JOIN Media m ON m.appId=dm.app_id AND m.id=dm.media_id AND m.ownerId=u.id
      JOIN MediaBlob b ON b.appId=m.appId AND b.hash=m.hash
      WHERE a.publicId=? AND a.active=1 AND u.externalId=CAST(? AS BINARY)
        AND u.status='active' AND u.deleted_at IS NULL
        AND u.attributes->>'$.handoff'='true' AND u.attributes->>'$.fixture'='true'
        AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)
        AND d.external_id=CAST(? AS BINARY) AND d.kind='moment' AND d.status='published' AND d.deleted_at IS NULL
        AND d.attributes->>'$.fixture'='true' AND d.attributes->>'$.curated'='true'
        AND d.attributes->'$.previewFor' IS NULL AND dm.role='gallery' AND dm.sort_order=0
        AND m.status='active' AND m.deletedAt IS NULL AND m.attributes->>'$.fixture'='true'
        AND m.mime='image/avif' AND m.hash=? AND LENGTH(b.data)=m.size AND SHA2(b.data,256)=m.hash
        AND NOT EXISTS (SELECT 1 FROM Media prior WHERE prior.appId=m.appId AND prior.ownerId=m.ownerId
          AND prior.attributes->>'$.momentPhotoId'=d.id)
      FOR UPDATE`, [mainId, 'handoff:' + name, 'handoff:' + photo, original])
    if (!current) continue

    const hash = hashes[photo]
    const data = readFileSync(new URL('./moment-photos/' + photo + '.webp', import.meta.url))
    if (digest(data) !== hash || data.toString('ascii', 0, 4) !== 'RIFF' || data.toString('ascii', 8, 12) !== 'WEBP')
      throw new Error('动态图片校验失败 ' + photo)
    await storeConnectionPhoto(db, current.app, { hash, data })
    const mediaId = uid()
    await db.execute(`INSERT INTO Media(id,appId,ownerId,hash,mime,size,attributes)
      VALUES(?,?,?,?,'image/webp',?,JSON_OBJECT('fixture',true,'momentPhotoId',?))`,
      [mediaId, current.app, current.owner, hash, data.length, current.moment])
    const [result] = await db.execute(`UPDATE discover_media SET media_id=?
      WHERE app_id=? AND id=? AND discover_item_id=? AND media_id=?`,
      [mediaId, current.app, current.attachment, current.moment, current.media])
    if (result.affectedRows !== 1) throw new Error('动态图片关联已变更 ' + photo)
    updated++
  }
  return updated
}

if (import.meta.main) {
  if (process.argv.length !== 3 || process.argv[2] !== '--apply') throw new Error('请显式指定 --apply 同步预置动态图片')
  const pool = connect()
  try {
    const updated = await transaction(pool, syncMomentPhotos)
    console.log(JSON.stringify({ updated }))
  } finally {
    await pool.end()
  }
}
