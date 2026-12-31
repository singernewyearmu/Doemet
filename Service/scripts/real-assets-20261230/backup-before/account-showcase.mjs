import assert from 'node:assert/strict'
import { connect, digest, lockUsers, one, relationship, rows, uid } from '../src/core.mjs'
import { arrival } from '../src/letters.mjs'
import { contacts, messageText, validateRequest } from '../src/rules.mjs'
import { limits, topics } from '../src/catalog.mjs'
import { mainId } from './app-config.mjs'
import { fillPresetProfiles } from './preset-profiles.mjs'
import { readConnectionPhoto, setConnectionAvatar, storeConnectionPhoto } from './connection-avatars.mjs'

// 本批只给固定账号布置一次。用户之后取消、删除或解除关系，脚本不会重新补回。
const batch = 'letters-20261228-v1'

async function arrange(db, expectedId) {
  const owner = await one(db, `SELECT u.id, u.appId, u.attributes FROM App a
    JOIN Identity i ON i.appId=a.id AND i.provider='email' AND i.subject='doemet@gmail.com'
    JOIN User u ON u.appId=a.id AND u.id=i.userId
    WHERE a.publicId=? AND a.active=1 AND u.status='active' AND u.deleted_at IS NULL
      AND u.attributes->>'$.fixture'='true' AND u.attributes->>'$.handoff' IS NULL`, [mainId])
  assert.ok(owner && owner.id === expectedId, '固定账号与备份不一致')
  const { id: me, appId: app } = owner
  const peers = await rows(db, `SELECT u.id,u.displayName,u.externalId,u.attributes FROM User u
    WHERE u.appId=? AND u.status='active' AND u.deleted_at IS NULL AND u.attributes->>'$.fixture'='true'
      AND NOT EXISTS (SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id)
      AND ((u.externalId IN ('handoff:Cleo','handoff:Theo') AND u.attributes->>'$.handoff'='true')
        OR (u.externalId IS NULL AND u.displayName IN ('Moss','Liam Carter') AND u.attributes->>'$.handoff' IS NULL
          AND EXISTS (SELECT 1 FROM SignupProfile p WHERE p.appId=u.appId AND p.userId=u.id
            AND p.draft->>'$.displayName'=u.displayName)))`, [app])
  assert.equal(peers.length, 4, '预置联系人的身份不明确')
  const byName = new Map(peers.map(peer => [peer.displayName, peer]))
  const liam = byName.get('Liam Carter')
  const moss = byName.get('Moss')
  const cleo = byName.get('Cleo')
  const theo = byName.get('Theo')
  assert.ok(liam && moss && cleo?.externalId === 'handoff:Cleo' && theo?.externalId === 'handoff:Theo')
  await lockUsers(db, app, [me, ...peers.map(person => person.id)])
  const done = await one(db, `SELECT target_id FROM doemet_actions WHERE app_id=? AND user_id=?
    AND action_type='accountLayout' AND ref_id=?`, [app, me, batch])
  if (done) return { batch, alreadyApplied: true }
  assert.ok(await one(db, `SELECT id FROM conversations WHERE app_id=? AND external_id=?
    AND attributes->>'$.fixture'='true' AND deleted_at IS NULL`, [app, 'direct:' + [me, liam.id].sort().join(':')]))
  assert.ok(await one(db, `SELECT id FROM connection_requests WHERE app_id=? AND sender_id=? AND recipient_id=?
    AND status='expired' AND message='Hello from a fellow reader.'`, [app, moss.id, me]))
  assert.ok(await one(db, 'SELECT 1 FROM doemet_papers WHERE app_id=? AND user_id=?', [app, me]))
  for (const peer of peers) {
    assert.equal(await relationship(db, app, me, peer.id), 'none', '已有关系或屏蔽，停止本批')
    const recent = await one(db, `SELECT status FROM connection_requests WHERE app_id=? AND
      ((sender_id=? AND recipient_id=?) OR (sender_id=? AND recipient_id=?))
      ORDER BY created_at DESC LIMIT 1`, [app, me, peer.id, peer.id, me])
    assert.ok(!recent || recent.status === 'expired', '保留已有申请或处理决定')
    const removed = await one(db, `SELECT 1 FROM doemet_actions WHERE app_id=? AND action_type='remove'
      AND ((user_id=? AND ref_id=?) OR (user_id=? AND ref_id=?))`, [app, me, peer.id, peer.id, me])
    assert.ok(!removed, '保留手动移除记录')
  }

  // 只复用交接包原图的字节，各张照片使用独立的媒体编号和权限。
  const photos = new Map()
  const pictures = await rows(db, `SELECT d.external_id,d.id AS moment,m.hash,m.mime,m.size FROM discover_items d
    JOIN discover_media dm ON dm.app_id=d.app_id AND dm.discover_item_id=d.id AND dm.sort_order=0
    JOIN Media m ON m.appId=d.app_id AND m.id=dm.media_id AND m.ownerId=d.owner_id
    JOIN MediaBlob b ON b.appId=m.appId AND b.hash=m.hash AND LENGTH(b.data)=m.size
    WHERE d.app_id=? AND d.external_id LIKE 'handoff:%' AND d.attributes->>'$.curated'='true'
      AND d.status='published' AND d.deleted_at IS NULL AND m.status='active' AND m.deletedAt IS NULL
      AND NOT EXISTS (SELECT 1 FROM user_blocks k WHERE k.app_id=d.app_id AND
        ((k.blocker_id=? AND k.blocked_id=d.owner_id) OR (k.blocker_id=d.owner_id AND k.blocked_id=?)))`,
    [app, me, me])
  for (const image of pictures) photos.set(image.external_id.slice('handoff:'.length), image)
  // 通信照片独立入库，不依赖某位笔友曾使用过这张头像。
  for (const key of ['campfire', 'sky']) {
    const photo = readConnectionPhoto(key)
    await storeConnectionPhoto(db, app, photo)
    photos.set(key, photo)
  }
  const changes = { batch, profiles: [], follows: [], requests: [], media: [], moments: [], favorites: [], letters: [], bottles: [] }
  async function attach(person, key) {
    if (!key) return null
    const image = photos.get(key)
    assert.ok(image, '缺少授权素材 ' + key)
    const id = uid()
    await db.execute(`INSERT INTO Media(id,appId,ownerId,hash,mime,size,attributes)
      VALUES(?,?,?,?,?,?,JSON_OBJECT('fixture',true,'batch',?))`,
      [id, app, person.id, image.hash, image.mime, image.size, batch])
    changes.media.push(id)
    return id
  }

  // 新笔友是没有登录身份的独立资料，不占用已移除的笔友或公开动态的作者。
  const samira = {
    id: uid(),
    attributes: { fixture: true, handoff: true, interestIds: ['books','art','nature'], languages: 'Arabic, English',
      timeZone: 'Asia/Riyadh', cityId: 'riyadh', askMe: 'Which part of your city would you sketch first?' }
  }
  await db.execute(`INSERT INTO User(id,appId,externalId,displayName,bio,attributes,updatedAt)
    VALUES(?,?,?,'Samira','Sketchbooks, quiet cafes and handwritten notes.',?,NOW(3))`,
    [samira.id, app, batch + ':samira', JSON.stringify(samira.attributes)])
  changes.profiles.push(samira.id)
  const avatar = await setConnectionAvatar(db, app, samira, readConnectionPhoto('Samira'))
  changes.media.push(avatar)
  await fillPresetProfiles(db)
  for (const peer of [liam, samira]) {
    for (const [from, to] of [[me, peer.id], [peer.id, me]]) {
      const id = uid()
      await db.execute('INSERT INTO user_follows(id,app_id,follower_id,following_id) VALUES(?,?,?,?)', [id, app, from, to])
      changes.follows.push(id)
    }
  }
  for (const [from, to, message] of [
    [moss.id, me, 'Hi! We both enjoy nature and books. Where is your favourite place to read outdoors?'],
    [theo.id, me, 'أحب تصوير الشوارع في الصباح. هل لديك مكان تحب العودة إليه؟'],
    [me, cleo.id, 'Your city walks look lovely. Do you ever bring a camera along?']
  ]) {
    await validateRequest(db, app, from, to)
    const id = uid()
    await db.execute(`INSERT INTO connection_requests(id,app_id,sender_id,recipient_id,pending_key,message,updated_at)
      VALUES(?,?,?,?,?,?,NOW(3))`, [id, app, from, to, [from, to].sort().join(':'), messageText(message, 240)])
    changes.requests.push(id)
  }

  // 我的动态使用自己的媒体记录，既不转移原作者的作品，也不增加对其他人的推荐。
  for (const [key, title, tags] of [
    ['portrait-river-winter', 'A quiet walk before the first snow.', ['winter','photography']],
    ['scene-moss-sledding', 'We found the best way down the hill.', ['nature','travel']]
  ]) {
    const id = uid()
    const image = await attach(owner, key)
    await db.execute(`INSERT INTO discover_items(id,app_id,external_id,owner_id,kind,title,description,tags,attributes,published_at,updated_at)
      VALUES(?,?,?,?,'moment',?,?,?,JSON_OBJECT('fixture',true,'previewFor',?,'batch',?),NOW(3),NOW(3))`,
      [id, app, batch + ':' + key, me, title, title, JSON.stringify(tags), me, batch])
    await db.execute('INSERT INTO discover_media(id,app_id,discover_item_id,media_id) VALUES(?,?,?,?)', [uid(), app, id, image])
    changes.moments.push(id)
  }
  for (const key of ['portrait-luna-winter', 'portrait-june-sunshine', 'portrait-cleo-city-walk']) {
    const item = photos.get(key).moment
    await one(db, 'SELECT id FROM discover_items WHERE app_id=? AND id=? FOR UPDATE', [app, item])
    if (await one(db, `SELECT 1 FROM doemet_actions WHERE app_id=? AND user_id=? AND action_type='hide' AND ref_id=?`,
      [app, me, item])) continue
    if (await one(db, 'SELECT 1 FROM discover_favorites WHERE app_id=? AND discover_item_id=? AND user_id=?',
      [app, item, me])) continue
    const id = uid()
    await db.execute('INSERT INTO discover_favorites(id,app_id,discover_item_id,user_id) VALUES(?,?,?,?)', [id, app, item, me])
    await db.execute(`UPDATE discover_items SET favorite_count=(SELECT COUNT(*) FROM discover_favorites
      WHERE app_id=? AND discover_item_id=?) WHERE app_id=? AND id=?`, [app, item, app, item])
    changes.favorites.push({ id, item })
  }

  // 在途只创建免费信件，按正式到达规则自然投递。已送达的夜蝠是历史来信，不产生可退款金额。
  const now = Date.now()
  const hour = 3600000
  const letters = [
    { from: liam, to: owner, carrier: 'letter', hours: 45, opened: true, save: true,
      body: 'I finished the book you mentioned on my walk home. Do you write in the margins or leave the pages untouched?' },
    { from: samira, to: owner, carrier: 'bat', hours: 18, photo: 'sky',
      body: 'رسمت السماء الليلة من نافذتي. ما أول نجمة رأيتها هذا المساء؟' },
    { from: liam, to: owner, carrier: 'whisper', hours: 8, photo: 'portrait-elliot-snow-forest', opened: true,
      body: 'There was no sound except the snow under my boots. I thought you would like this trail.' },
    { from: samira, to: owner, carrier: 'whisper', hours: 2, photo: 'campfire',
      body: 'The fire is nearly out. I saved the last page in my sketchbook for the story you promised to tell me.' },
    { from: owner, to: liam, carrier: 'letter', hours: 0.5, photo: 'portrait-river-winter', paper: 'moonlit',
      body: 'I found a little bookshop behind the station. A train ticket from 1987 was tucked between two pages. What would you keep as a bookmark?' },
    { from: owner, to: samira, carrier: 'whisper', hours: 0.75, photo: 'scene-moss-sledding', paper: 'ocean',
      body: 'Today we raced down a hill in the snow. I wish I could send you the sound of everyone laughing.' }
  ]
  for (const [index, entry] of letters.entries()) {
    const { from, to, carrier } = entry
    const sent = now - entry.hours * hour
    const zone = carrier === 'bat' ? from.attributes.timeZone : to.attributes.timeZone
    const due = arrival(carrier, sent, zone, from.attributes.cityId, to.attributes.cityId)
    const arrived = due <= now
    if (carrier === 'bat') assert.ok(arrived && to.id === me)
    if (from.id === me) assert.ok(!arrived && ['letter','whisper'].includes(carrier))
    const paper = entry.paper || 'classic'
    const image = await attach(from, entry.photo)
    const body = messageText(entry.body, limits[carrier])
    const id = uid()
    const hash = digest(JSON.stringify([to.id, carrier, body, paper, image]))
    const readAt = entry.opened ? new Date(due + 60000) : null
    await db.execute(`INSERT INTO doemet_letters(id,app_id,sender_id,recipient_id,request_id,digest,carrier,
      body,media_id,paper,cost,zone,status,sent_at,arrival_at,read_at) VALUES(?,?,?,?,?,?,?,?,?,?,0,?,?,?,?,?)`,
      [id, app, from.id, to.id, batch + ':letter:' + index, hash, carrier, body, image, paper, zone,
        arrived ? 'arrived' : 'travelling', new Date(sent), new Date(due), readAt])
    if (entry.save) {
      assert.ok(arrived)
      await db.execute(`INSERT INTO doemet_actions(app_id,user_id,action_type,ref_id,target_id) VALUES(?,?,'saved',?,?)`,
        [app, me, id, id])
    }
    changes.letters.push(id)
  }

  const bottles = [
    [moss, topics[2], 'scene-moss-sledding', 'We took the long way home and found a hill made for sledding. What little adventure made you smile today?'],
    [cleo, topics[1], 'portrait-cleo-city-walk', 'Every street has a detail you miss the first time. What would you show a visitor in your neighbourhood?'],
    [liam, topics[0], 'sky', 'I take a book outside when the stars come out. Which story would you want to read again for the very first time?'],
    [owner, topics[0], 'portrait-river-winter', 'What are you reading tonight? I am looking for a book to take on a long train ride.']
  ]
  for (const [author, topic, photo, body] of bottles) {
    const mine = author.id === me
    if (mine && await one(db, `SELECT id FROM doemet_bottles WHERE app_id=? AND user_id=?
      AND status IN ('pending','preview_pending')`, [app, me])) continue
    const image = await attach(author, photo)
    const id = uid()
    await db.execute(`INSERT INTO doemet_bottles(id,app_id,user_id,request_id,topic,body,paper,media_id,status,created_at)
      VALUES(?,?,?,?,?,?,'classic',?,?,?)`,
      [id, app, author.id, batch + ':bottle:' + changes.bottles.length, topic, messageText(body, limits.bottle),
        image, mine ? 'preview_pending' : 'preview', new Date(now - changes.bottles.length * 60000)])
    if (!mine) {
      await db.execute(`INSERT INTO doemet_actions(app_id,user_id,action_type,ref_id,target_id)
        VALUES(?,?,'bottlePreview',?,?)`, [app, me, id, id])
    }
    changes.bottles.push(id)
  }
  const pals = await contacts(db, app, me)
  assert.ok([liam, samira].every(peer => pals.some(pal => pal.id === peer.id)))
  await db.execute(`INSERT INTO doemet_actions(app_id,user_id,action_type,ref_id,target_id)
    VALUES(?,?,'accountLayout',?,?)`, [app, me, batch, me])
  return changes
}

const [mode, expectedId] = process.argv.slice(2)
assert.ok(['--dry-run', '--apply'].includes(mode) && expectedId, '请指定核验方式与备份内的账号编号')
const pool = connect()
const db = await pool.getConnection()
try {
  await db.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED')
  await db.beginTransaction()
  const changes = await arrange(db, expectedId)
  if (mode === '--apply') await db.commit()
  else await db.rollback()
  console.log(JSON.stringify(changes))
} catch (error) {
  await db.rollback()
  console.error('账号布置未提交', error.code || error.message)
  if (error.code === 'ERR_ASSERTION') console.error(error.message)
  process.exitCode = 1
} finally {
  db.release()
  await pool.end()
}
