import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { root, digest, hashPassword, uid, one } from '../src/core.mjs'
import { createApplication, mainId } from './app-config.mjs'
import { fillConnectionAvatars } from './connection-avatars.mjs'
import { fillPresetProfiles } from './preset-profiles.mjs'

export { mainId }

export async function seedDoemet(db, env) {
  if (process.env.NODE_ENV === 'production') throw new Error('禁止在生产库创建开发数据')
  const exists = await one(db, 'SELECT id FROM App WHERE publicId=?', [mainId])
  if (exists) {
    if (
      !(await one(db, 'SELECT appId FROM AppKey WHERE appId=? AND keyHash=?', [exists.id, digest(env.APP_KEY)]))
    ) {
      throw new Error('开发库与本地凭据不匹配，请恢复原有 dev.env')
    }
    return
  }
  const requirements = readFileSync(resolve(root, '../AGENTS.md'), 'utf8')
  const email = requirements.match(/固定测试账号：\*\*\s*([^\s]+)/)?.[1]
  const password = requirements.match(/固定测试初始密码：\*\*\s*([0-9]+)/)?.[1]
  if (!email || !password) throw new Error('未找到项目指定的账号')
  const me = uid()
  const userPassword = await hashPassword(password)
  await db.beginTransaction()
  try {
    const app = await createApplication(db, env)
    const createUser = async (id, name) => {
      const profile = {
        fixture: true,
        ageVisible: false,
        interestIds: ['books'],
        timeZone: 'Asia/Riyadh',
        cityId: 'riyadh'
      }
      await db.query(
        'INSERT INTO User (appId,id,displayName,bio,attributes,updatedAt) VALUES (?,?,?,?,?,NOW(3))',
        [app, id, name, id === me ? 'Collecting little moments and stories along the way.' : '', JSON.stringify(profile)]
      )
      await db.query('INSERT INTO SignupProfile VALUES (?,?,1,?,NOW(3))', [
        app,
        id,
        JSON.stringify({ displayName: name, interestIds: profile.interestIds })
      ])
    }
    await createUser(me, 'River')
    await db.query("INSERT INTO Identity VALUES (?,?,'email',?,?)", [app, me, email.toLowerCase(), userPassword])
    for (const [name, body] of [
      ['Nora Ellis', 'Which book would you read again?'],
      ['Liam Carter', 'I took the long way home today. How was your walk?']
    ]) {
      const friend = uid()
      const chat = uid()
      await createUser(friend, name)
      const key = 'direct:' + [me, friend].sort().join(':')
      await db.query(
        'INSERT INTO conversations(id,app_id,external_id,attributes,last_message_at,updated_at) VALUES (?,?,?,JSON_OBJECT("fixture",true),NOW(3),NOW(3))',
        [chat, app, key]
      )
      for (const [a, b] of [
        [me, friend],
        [friend, me]
      ]) {
        await db.query('INSERT INTO user_follows (id,app_id,follower_id,following_id) VALUES (?,?,?,?)', [
          uid(),
          app,
          a,
          b
        ])
        await db.query('INSERT INTO conversation_members(id,app_id,conversation_id,user_id) VALUES (?,?,?,?)', [
          uid(),
          app,
          chat,
          a
        ])
      }
      await db.query(
        'INSERT INTO direct_messages(id,app_id,external_id,conversation_id,sender_id,body,attributes) VALUES (?,?,?,?,?,?,JSON_OBJECT("fixture",true,"type","text"))',
        [uid(), app, uid(), chat, friend, body]
      )
    }
    for (const [name, incoming] of [
      ['Moss', true],
      ['Luna', false]
    ]) {
      const peer = uid()
      await createUser(peer, name)
      const [from, to] = incoming ? [peer, me] : [me, peer]
      await db.query(
        'INSERT INTO connection_requests(id,app_id,sender_id,recipient_id,pending_key,message,updated_at) VALUES (?,?,?,?,?,?,NOW(3))',
        [uid(), app, from, to, [me, peer].sort().join(':'), 'Hello from a fellow reader.']
      )
    }
    await fillConnectionAvatars(db, { apply: true })
    await fillPresetProfiles(db)
    await db.commit()
  } catch (error) {
    await db.rollback()
    throw error
  }
}
