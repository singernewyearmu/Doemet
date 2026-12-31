// 新库先运行 handoff，再按需执行 account-showcase，最后执行本脚本的 --dry-run 和 --apply。
// 未布置展示批次时只换已有角色的图片，绝不补建账号、关系或信件。
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { connect, digest, one, root, rows, socketPath, transaction, uid } from '../src/core.mjs'
import { mainId } from './app-config.mjs'
import { connectionPeers, storeConnectionPhoto } from './connection-avatars.mjs'

const batch = 'real-assets-20261230'
const showcase = 'letters-20261228-v1'
const directory = join(root, 'scripts', batch)
const manifestHash = 'bb3ca1ceb4da2c22bd1c5c6072dd49dff238210aacef89089458c3d2addea005'

function check(ok, reason) {
  if (!ok) throw new Error('素材核验失败 · ' + reason)
}

// 固定定版清单的摘要，避免把候选图、错误映射或替换过的文件带入库。
export async function readAssets() {
  const source = readFileSync(join(directory, 'manifest.json'))
  check(digest(source) === manifestHash, '清单版本')
  const manifest = JSON.parse(source)
  check(manifest.batch === batch, '素材批次')
  const files = {
    avatars: Object.entries(manifest.avatars),
    moments: manifest.moments.map(item => [item.photo_key, item]),
    live: Object.entries(manifest.live_covers),
    letters: manifest.letters.map(item => [item.showcase_index, item])
  }
  const hashes = new Set()
  const assets = {}
  for (const [category, entries] of Object.entries(files)) {
    const images = new Map()
    for (const [key, item] of entries) {
      const data = readFileSync(join(directory, category, item.file))
      check(data.length === item.size_bytes && digest(data) === item.sha256, item.file)
      check(data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP', item.file)
      const { info } = await sharp(data, { failOn: 'warning' }).raw().toBuffer({ resolveWithObject: true })
      check(info.width === item.width && info.height === item.height, item.file)
      images.set(key, { ...item, data, hash: item.sha256 })
      hashes.add(item.sha256)
    }
    assets[category] = images
  }
  check(hashes.size === 30, '应有 30 张独立图片')
  return assets
}

// 按身份来源分别核验，两条 Luna 共用文件，但各自拥有独立的媒体与权限。
export async function collectTargets(db, assets) {
  const accounts = await rows(db, `SELECT u.id,u.appId FROM App a
    JOIN Identity i ON i.appId=a.id AND i.provider='email' AND i.subject='doemet@gmail.com'
    JOIN User u ON u.appId=a.id AND u.id=i.userId
    WHERE a.publicId=? AND a.active=1 AND u.status='active' AND u.deleted_at IS NULL
      AND u.attributes->>'$.fixture'='true' AND u.attributes->>'$.handoff' IS NULL FOR UPDATE`, [mainId])
  check(accounts.length === 1, '固定账号')
  const { appId: app, id: me } = accounts[0]
  const targets = []
  const early = await connectionPeers(db, app, me)
  const peers = new Map(early.map(peer => [peer.displayName, peer]))
  check(early.length === 4 && peers.size === 4, '早期预置联系人')
  for (const peer of early) {
    const name = peer.displayName
    check(!peer.avatar_url && assets.avatars.has(name), '早期头像')
    targets.push({ category: 'avatars', key: 'early:' + name, image: assets.avatars.get(name),
      id: peer.id, owner: peer.id, media: peer.avatarId })
  }

  const authors = new Map()
  for (const { author } of assets.moments.values()) {
    if (authors.has(author)) continue
    const key = 'handoff:' + author
    const users = await rows(db, `SELECT u.id,u.avatarId FROM User u
      WHERE u.appId=? AND u.externalId=CAST(? AS BINARY) AND u.displayName=CAST(? AS BINARY)
        AND u.attributes->>'$.handoff'='true' AND u.attributes->>'$.fixture'='true'
        AND u.status='active' AND u.deleted_at IS NULL AND COALESCE(u.avatar_url,'')=''
        AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id) FOR UPDATE`,
      [app, key, author])
    check(users.length === 1, key)
    const user = users[0]
    authors.set(author, user.id)
    targets.push({ category: 'avatars', key, image: assets.avatars.get(author),
      id: user.id, owner: user.id, media: user.avatarId })
  }

  for (const [photo, image] of assets.moments) {
    const key = 'handoff:' + photo
    const owner = authors.get(image.author)
    const matches = await rows(db, `SELECT dm.id,dm.media_id AS media,d.id AS moment
      FROM discover_items d JOIN discover_media dm ON dm.app_id=d.app_id AND dm.discover_item_id=d.id
      WHERE d.app_id=? AND d.external_id=CAST(? AS BINARY) AND d.owner_id=?
        AND d.kind='moment' AND d.status='published' AND d.deleted_at IS NULL
        AND d.attributes->>'$.fixture'='true' AND d.attributes->>'$.curated'='true'
        AND d.attributes->'$.previewFor' IS NULL AND dm.role='gallery' AND dm.sort_order=0 FOR UPDATE`,
      [app, key, owner])
    check(matches.length === 1, key)
    targets.push({ category: 'moments', key, image, owner, ...matches[0] })
  }

  for (const [name, image] of assets.live) {
    const key = 'handoff:room:' + name
    const owner = authors.get(name)
    const matches = await rows(db, `SELECT c.room_id AS id,c.cover_id AS media FROM doemet_live_chat c
      JOIN doemet_live l ON l.app_id=c.app_id AND l.id=c.room_id AND l.host_id=c.host_id
      WHERE c.app_id=? AND c.request_id=CAST(? AS BINARY) AND c.host_id=?
        AND c.sample_for=? AND l.ended_at IS NULL FOR UPDATE`, [app, key, owner, me])
    check(matches.length === 1, key)
    targets.push({ category: 'live', key, image, owner, ...matches[0] })
  }

  const marker = await rows(db, `SELECT target_id FROM doemet_actions
    WHERE app_id=? AND user_id=? AND action_type='accountLayout' AND ref_id=? FOR UPDATE`, [app, me, showcase])
  const samiraKey = showcase + ':samira'
  const users = await rows(db, `SELECT u.id,u.avatarId FROM User u
    WHERE u.appId=? AND u.externalId=CAST(? AS BINARY) AND u.displayName='Samira'
      AND u.status='active' AND u.deleted_at IS NULL AND COALESCE(u.avatar_url,'')=''
      AND u.attributes->>'$.fixture'='true' AND u.attributes->>'$.handoff'='true'
      AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id) FOR UPDATE`,
    [app, samiraKey])
  const letters = await rows(db, `SELECT id,request_id,sender_id,recipient_id,carrier,body,paper,digest,media_id AS media
    FROM doemet_letters WHERE app_id=? AND request_id LIKE ? FOR UPDATE`, [app, showcase + ':letter:%'])
  if (!marker.length && !users.length && !letters.length) {
    return { app, me, targets, missing: [samiraKey, ...Array.from(assets.letters.keys(), i => showcase + ':letter:' + i)] }
  }
  check(marker.length === 1 && marker[0].target_id === me && users.length === 1 && letters.length === 6, '展示批次不完整')
  const samira = users[0]
  targets.push({ category: 'avatars', key: samiraKey, image: assets.avatars.get('Samira'),
    id: samira.id, owner: samira.id, media: samira.avatarId })
  const people = new Map([['Samira', samira.id], ['owner', me], ['Liam Carter', peers.get('Liam Carter').id]])
  for (const [index, image] of assets.letters) {
    const key = showcase + ':letter:' + index
    const matches = letters.filter(letter => letter.request_id === key)
    check(matches.length === 1, key)
    const letter = matches[0]
    const [sender, recipient] = image.direction.split('->')
    const owner = people.get(sender)
    check(letter.sender_id === owner && letter.recipient_id === people.get(recipient)
      && letter.carrier === image.carrier && letter.digest === letterDigest(letter, letter.media), key)
    targets.push({ category: 'letters', key, image, owner, ...letter })
  }
  return { app, me, targets, missing: [] }
}

function letterDigest(letter, media) {
  return digest(JSON.stringify([letter.recipient_id, letter.carrier, letter.body, letter.paper, media]))
}

// 对比旧指针，防止覆盖其他任务同时修改的关联。信件摘要与图片在同一次更新内变更。
async function redirect(db, app, target, media) {
  const { category, id, owner, media: previous } = target
  let result
  if (category === 'avatars') {
    result = await db.execute(`UPDATE User SET avatarId=? WHERE appId=? AND id=? AND avatarId <=> ?
      AND status='active' AND deleted_at IS NULL AND attributes->>'$.fixture'='true' AND COALESCE(avatar_url,'')=''
      AND NOT EXISTS (SELECT 1 FROM Identity WHERE appId=? AND userId=?)`,
      [media, app, id, previous, app, owner])
  } else if (category === 'moments') {
    result = await db.execute(`UPDATE discover_media SET media_id=? WHERE app_id=? AND id=?
      AND discover_item_id=? AND sort_order=0 AND media_id=?`, [media, app, id, target.moment, previous])
  } else if (category === 'live') {
    result = await db.execute(`UPDATE doemet_live_chat SET cover_id=? WHERE app_id=? AND room_id=?
      AND host_id=? AND cover_id=?`, [media, app, id, owner, previous])
  } else if (category === 'letters') {
    result = await db.execute(`UPDATE doemet_letters SET media_id=?,digest=? WHERE app_id=? AND id=?
      AND sender_id=? AND request_id=? AND media_id <=> ? AND digest=?`,
      [media, letterDigest(target, media), app, id, owner, target.key, previous, target.digest])
  }
  check(result?.[0].affectedRows === 1, target.key + ' 关联已改变')
}

async function currentImage(db, app, target) {
  if (target.media === null) {
    check(target.category === 'avatars' || target.key === showcase + ':letter:0', target.key)
    return null
  }
  const image = await one(db, `SELECT m.hash,m.mime,m.size,m.attributes FROM Media m
    JOIN MediaBlob b ON b.appId=m.appId AND b.hash=m.hash AND LENGTH(b.data)=m.size AND SHA2(b.data,256)=m.hash
    WHERE m.appId=? AND m.id=? AND m.ownerId=? AND m.status='active' AND m.deletedAt IS NULL
      AND m.attributes->>'$.fixture'='true' FOR UPDATE`, [app, target.media, target.owner])
  check(image, target.key + ' 媒体归属或字节')
  return image
}

export async function syncAssets(db, assets, mode) {
  check(['--dry-run', '--apply', '--rollback'].includes(mode), '运行方式')
  check(db.connection.config.socketPath === socketPath, '数据库连接方式')
  const state = await one(db, 'SELECT DATABASE() AS name,@@socket AS socket')
  const isolated = /^doemet_assets_test_[a-f0-9]{12}$/.test(state.name)
  check(state.socket === socketPath && (state.name === 'admin_v2_dev' || isolated), '仅限本机开发库或隔离测试库')
  const plan = await collectTargets(db, assets)
  return syncTargetImages(db, plan, mode)
}

// 由调用方在同一事务内确认环境、锁定并核验目标。正式迁移另行校验线上备份和旧图。
export async function syncTargetImages(db, { app, targets, missing }, mode) {
  check(['--dry-run', '--apply', '--rollback'].includes(mode), '同步方式')
  const changed = { avatars: 0, moments: 0, live: 0, letters: 0 }
  const keys = []
  const rollback = mode === '--rollback'
  let before
  if (rollback) {
    const snapshot = JSON.parse(readFileSync(join(directory, 'backup-before', 'backup-manifest.json')))
    before = new Map(snapshot.pointers.map(pointer => [pointer.key, pointer]))
    check(before.size === targets.length, '备份范围不同')
  }
  for (const target of targets) {
    const { category, key, image, owner } = target
    const current = await currentImage(db, app, target)
    if (rollback) {
      const old = before.get(key)
      check(old?.category === category, key + ' 缺少原指针')
      const fingerprint = target.media ? digest(target.media) : null
      if (old.mediaFingerprint === fingerprint && old.hash === (current?.hash ?? null)) continue
      check(current?.hash === image.hash && current.attributes.realAssetsBatch === batch
        && current.attributes.businessKey === key, key + ' 已有其他更改')
      let previous = null
      if (old.mediaFingerprint) {
        const match = await rows(db, `SELECT id FROM Media WHERE appId=? AND ownerId=? AND hash=?
          AND SHA2(id,256)=? AND status='active' AND deletedAt IS NULL FOR UPDATE`,
          [app, owner, old.hash, old.mediaFingerprint])
        check(match.length === 1, key + ' 原媒体不存在')
        previous = match[0].id
        await currentImage(db, app, { ...target, media: previous })
      }
      await redirect(db, app, target, previous)
    } else {
      if (current?.hash === image.hash) {
        check(current.mime === 'image/webp' && current.size === image.size_bytes, key + ' 媒体类型或大小')
        continue
      }
      if (mode === '--apply') {
        await storeConnectionPhoto(db, app, image)
        const media = uid()
        const attributes = { fixture: true, realAssetsBatch: batch, category, businessKey: key }
        if (category === 'avatars') attributes.profileRole = 'avatar'
        if (category === 'moments') attributes.momentPhotoId = target.moment
        if (category === 'live') attributes.liveCoverRoom = target.id
        await db.execute(`INSERT INTO Media(id,appId,ownerId,hash,mime,size,width,height,attributes)
          VALUES(?,?,?,?,'image/webp',?,?,?,?)`,
          [media, app, owner, image.hash, image.size_bytes, image.width, image.height, JSON.stringify(attributes)])
        await redirect(db, app, target, media)
      }
    }
    changed[category]++
    keys.push(key)
  }
  return { mode, matched: targets.length, changed, count: keys.length, keys, missing }
}

if (import.meta.main) {
  const mode = process.argv[2] ?? '--dry-run'
  let pool
  try {
    check(process.argv.length <= 3 && !process.env.DATABASE_URL && process.env.NODE_ENV !== 'production', '本机环境')
    const assets = await readAssets()
    pool = connect()
    const config = pool.pool.config.connectionConfig
    check(config.socketPath === socketPath && config.database === 'admin_v2_dev', '开发库连接')
    const result = await transaction(pool, db => syncAssets(db, assets, mode))
    console.log(JSON.stringify(result))
  } catch (error) {
    // 数据库异常可能含有媒体字节或身份字段。
    const safe = error.message.startsWith('素材核验失败') ? error.message : error.code || error.name
    console.error('已停止同步', safe)
    process.exitCode = 1
  } finally {
    if (pool) await pool.end()
  }
}
