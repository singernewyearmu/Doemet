import { contacts, expireRequests, requestState, validateRequest, messageText } from './rules.mjs'
import {
  communityAuthor,
  digest,
  fail,
  field,
  lockUsers,
  one,
  relationship,
  requireFriends,
  rows,
  transaction,
  uid
} from './core.mjs'
import { cancelBetween } from './letters.mjs'

const follow =
  'INSERT INTO user_follows(id,app_id,follower_id,following_id) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE id=id'
const pairKey = (a, b) => [a, b].sort().join(':')

async function importedAuthorAccess(db, app, me, peer) {
  const viewer = await one(db, "SELECT id FROM User WHERE appId=? AND id=? AND attributes->>'$.fixture'='true'", [app, me])
  if (viewer) return { canRequest: true }
  return communityAuthor(db, app, peer, me)
}

export function socialRoutes(api, pool) {
  api('GET', '/users', 'profile', ({ ctx }) =>
    rows(
      pool,
      `SELECT id,displayName,bio,avatarId FROM User u
    WHERE appId=? AND id<>? AND (JSON_EXTRACT(u.attributes,'$.handoff') IS NULL OR EXISTS(SELECT 1 FROM User v WHERE v.appId=u.appId AND v.id=? AND JSON_EXTRACT(v.attributes,'$.fixture')=true)) AND status='active' AND deleted_at IS NULL AND NOT EXISTS
    (SELECT 1 FROM user_blocks WHERE app_id=u.appId AND ((blocked_id=u.id AND blocker_id=?) OR (blocked_id=? AND blocker_id=u.id)))
    ORDER BY createdAt DESC,id LIMIT 100`,
      [ctx.app, ctx.me, ctx.me, ctx.me, ctx.me]
    )
  )
  api('GET', '/users/:id', 'profile', async ({ ctx, params }) => {
    const state = await relationship(pool, ctx.app, ctx.me, params.id)
    const user = await one(
      pool,
      "SELECT id,displayName,bio,avatarId FROM User WHERE appId=? AND id=? AND deleted_at IS NULL AND status='active'",
      [ctx.app, params.id]
    )
    if (
      !user ||
      state === 'blocked' ||
      (ctx.me !== params.id &&
        ctx.rules.profile !== 'all' &&
        !(ctx.rules.profile === 'friends' && state === 'friends'))
    )
      fail(404, 'NOT_FOUND', '资料不可见')
    if (ctx.publicId !== '83293368') return { ...user, relationship: state }
    const profile = await one(
      pool,
      'SELECT attributes,gender,TIMESTAMPDIFF(YEAR,birthDate,UTC_DATE()) AS age FROM User WHERE appId=? AND id=?',
      [ctx.app, params.id]
    )
    const a = profile.attributes
    if (a.handoff) {
      const access = await importedAuthorAccess(pool, ctx.app, ctx.me, params.id)
      if (!access) fail(404, 'NOT_FOUND', '资料不可见')
      if (!access.canRequest) user.profileOnly = true
    }
    const data = {
      ...user,
      relationship: state,
      interestIds: a.interestIds || [],
      study: a.study,
      occupation: a.occupation,
      languages: a.languages,
      belief: a.belief,
      askMe: a.askMe
    }
    if (a.showSchool) data.school = a.school
    if (a.showAge) {
      data.age = profile.age
      if (a.fixture && profile.age == null) data.age = a.handoffAge
    }
    if (profile.gender && profile.gender !== 'hidden')
      data.gender = profile.gender === 'custom' ? a.genderText : profile.gender
    if (ctx.me === params.id || state === 'friends' || state === 'connected') return data
    const status = await requestState(pool, ctx.app, ctx.me, params.id)
    if (status.request) {
      const request = status.request
      data.request = { ...request, incoming: request.senderId !== ctx.me }
      // 动态下架后仍允许本人查看和撤回已经提交的申请。
      delete data.profileOnly
    }
    if (status.retryMs) data.requestRetryMs = status.retryMs
    if (status.closed) data.requestClosed = true
    if (status.expired) data.expiredRequest = status.expired
    return data
  })
  api('GET', '/users/me/friends', 'social', ({ ctx }) =>
    ctx.publicId === '83293368'
      ? contacts(pool, ctx.app, ctx.me)
      : rows(
          pool,
          `SELECT u.id,u.displayName,u.bio,u.avatarId
    FROM user_follows a JOIN user_follows b ON a.app_id=b.app_id AND a.follower_id=b.following_id AND a.following_id=b.follower_id
    JOIN User u ON u.appId=a.app_id AND u.id=a.following_id WHERE a.app_id=? AND a.follower_id=? AND u.status='active' AND u.deleted_at IS NULL
    ORDER BY a.created_at DESC`,
          [ctx.app, ctx.me]
        )
  )
  api('GET', '/users/me/blocked', 'social', ({ ctx }) =>
    rows(
      pool,
      'SELECT u.id,u.displayName FROM User u JOIN user_blocks b ON u.appId=b.app_id AND u.id=b.blocked_id WHERE b.app_id=? AND b.blocker_id=?',
      [ctx.app, ctx.me]
    )
  )
  for (const action of ['follow', 'block']) {
    for (const method of ['PUT', 'DELETE']) {
      api(method, '/users/:id/' + action, 'social', ({ ctx, params }) =>
        transaction(pool, async (db) => {
          const { app, me, rules } = ctx
          const peer = params.id
          if (peer === me) fail(400, 'INVALID_TARGET', '不能对自己操作')
          await lockUsers(db, app, [me, peer])
          const key = pairKey(me, peer)
          const clearBoth =
            'DELETE FROM user_follows WHERE app_id=? AND ((follower_id=? AND following_id=?) OR (follower_id=? AND following_id=?))'
          if (action === 'block') {
            if (method === 'PUT') {
              await db.execute(
                'INSERT INTO user_blocks(id,app_id,blocker_id,blocked_id) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE id=id',
                [uid(), app, me, peer]
              )
              await db.execute(clearBoth, [app, me, peer, peer, me])
              await db.execute(
                "UPDATE connection_requests SET status='cancelled',pending_key=NULL,updated_at=NOW(3) WHERE app_id=? AND pending_key=?",
                [app, key]
              )
              if (ctx.publicId === '83293368') {
                await cancelBetween(db, app, me, peer)
                await db.execute(
                  "UPDATE doemet_replies SET pending_key=NULL,status='cancelled' WHERE app_id=? AND pending_key=?",
                  [app, key]
                )
                await db.execute(
                  "UPDATE conversations SET attributes=JSON_REMOVE(attributes,'$.replyConnected') WHERE app_id=? AND external_id=?",
                  [app, 'direct:' + key]
                )
              }
            } else
              await db.execute('DELETE FROM user_blocks WHERE app_id=? AND blocker_id=? AND blocked_id=?', [
                app,
                me,
                peer
              ])
          } else if (method === 'PUT') {
            if (rules.social === 'request' || (await relationship(db, app, me, peer)) === 'blocked')
              fail(403, 'FOLLOW_DENIED', '无法关注')
            await db.execute(follow, [uid(), app, me, peer])
            if ((await relationship(db, app, me, peer)) === 'friends') {
              await db.execute(
                "UPDATE connection_requests SET status='accepted',pending_key=NULL,updated_at=NOW(3) WHERE app_id=? AND pending_key=?",
                [app, key]
              )
            }
          } else if (rules.social === 'request') {
            await db.execute(clearBoth, [app, me, peer, peer, me])
          } else {
            await db.execute('DELETE FROM user_follows WHERE app_id=? AND follower_id=? AND following_id=?', [
              app,
              me,
              peer
            ])
          }
          return { relationship: await relationship(db, app, me, peer) }
        })
      )
    }
  }
  api('GET', '/users/me/requests', 'social', async ({ ctx }) => {
    if (ctx.publicId === '83293368') await expireRequests(pool, ctx.app)
    return rows(
      pool,
      `SELECT id,sender_id AS senderId,recipient_id AS recipientId,message,status,created_at AS createdAt
    FROM connection_requests WHERE app_id=? AND (sender_id=? OR recipient_id=?) ORDER BY status='pending' DESC,created_at DESC LIMIT 100`,
      [ctx.app, ctx.me, ctx.me]
    )
  })
  api('POST', '/users/:id/requests', 'social', ({ ctx, params, body }, reply) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      const peer = params.id
      if (me === peer || ctx.rules.social === 'follow') fail(403, 'REQUEST_DENIED', '不能发起申请')
      await lockUsers(db, app, [me, peer])
      const doemet = ctx.publicId === '83293368'
      if (doemet) {
        const importedProfile = await one(
          db,
          "SELECT id FROM User WHERE appId=? AND id=? AND JSON_EXTRACT(attributes,'$.handoff')=true",
          [app, peer]
        )
        if (importedProfile) {
          const access = await importedAuthorAccess(db, app, me, peer)
          if (!access?.canRequest) fail(404, 'NOT_FOUND', '资料不可见')
        }
        await expireRequests(db, app)
      }
      const request = doemet && body.requestId ? field(body.requestId, 128) : null
      if (request) {
        const seen = await one(
          db,
          `SELECT r.id,r.status,r.recipient_id,r.message FROM doemet_actions a JOIN connection_requests r ON r.app_id=a.app_id AND r.id=a.target_id WHERE a.app_id=? AND a.user_id=? AND a.action_type='request' AND a.ref_id=?`,
          [app, me, request]
        )
        if (seen) {
          if (seen.recipient_id !== peer || seen.message !== messageText(body.message, 240))
            fail(409, 'REQUEST_REUSED', '请求冲突')
          return { id: seen.id, status: seen.status, senderId: me }
        }
      }
      const state = await relationship(db, app, me, peer)
      if (state === 'blocked') fail(403, 'REQUEST_DENIED', '不能发起申请')
      if (state === 'friends' || state === 'connected') fail(409, 'ALREADY_CONNECTED', '已经是好友')
      const key = pairKey(me, peer)
      const old = await one(
        db,
        'SELECT id,sender_id AS senderId,status FROM connection_requests WHERE app_id=? AND pending_key=?',
        [app, key]
      )
      if (old && old.senderId !== me) fail(409, 'INCOMING_REQUEST_EXISTS', '请先处理收到的申请')
      if (old) return old
      if (doemet) await validateRequest(db, app, me, peer)
      const id = uid()
      if (request)
        await db.execute(
          "INSERT INTO doemet_actions(app_id,user_id,action_type,ref_id,target_id) VALUES (?,?,'request',?,?)",
          [app, me, request, id]
        )
      await db.execute(
        'INSERT INTO connection_requests(id,app_id,sender_id,recipient_id,pending_key,message,updated_at) VALUES (?,?,?,?,?,?,NOW(3))',
        [id, app, me, peer, key, doemet ? messageText(body.message, 240) : field(body.message, 500, false)]
      )
      await db.execute(
        "INSERT INTO notifications(id,app_id,user_id,type,title,body,target_type,target_id,data) VALUES (?,?,?,'request','New request','','request',?,JSON_OBJECT())",
        [uid(), app, peer, id]
      )
      reply.code(201)
      return { id, senderId: me, recipientId: peer, status: 'pending' }
    })
  )
  for (const [action, status] of Object.entries({
    accept: 'accepted',
    reject: 'declined',
    cancel: 'cancelled'
  })) {
    api('POST', '/users/me/requests/:id/' + action, 'social', ({ ctx, params }) =>
      transaction(pool, async (db) => {
        const { app, me } = ctx
        const sql =
          'SELECT id,sender_id AS sender,recipient_id AS recipient,status FROM connection_requests WHERE app_id=? AND id=?'
        const request = await one(db, sql, [app, params.id])
        const role = action === 'cancel' ? 'sender' : 'recipient'
        if (request?.[role] !== me) fail(404, 'NOT_FOUND', '申请不存在')
        const { id, sender, recipient } = request
        await lockUsers(db, app, [sender, recipient])
        if (ctx.publicId === '83293368') await expireRequests(db, app)
        const current = await one(db, sql + ' FOR UPDATE', [app, id])
        if (current?.status === status) return { id, status }
        if (current?.status !== 'pending') fail(409, 'ALREADY_HANDLED', '申请已处理')
        if (action === 'accept') {
          if (ctx.rules.social === 'follow' || (await relationship(db, app, sender, recipient)) === 'blocked')
            fail(403, 'CONTACT_DENIED', '不能建立关系')
          await db.execute(follow, [uid(), app, sender, recipient])
          await db.execute(follow, [uid(), app, recipient, sender])
        }
        await db.execute(
          'UPDATE connection_requests SET status=?,pending_key=NULL,updated_at=NOW(3) WHERE app_id=? AND id=?',
          [status, app, id]
        )
        return { id, status }
      })
    )
  }
  api('DELETE', '/users/:id/connection', 'social', ({ ctx, params }) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      if (ctx.publicId !== '83293368') fail(404, 'NOT_FOUND', '不可用')
      const peer = params.id
      await lockUsers(db, app, [me, peer])
      await requireFriends(db, app, me, peer)
      await db.execute(
        'DELETE FROM user_follows WHERE app_id=? AND ((follower_id=? AND following_id=?) OR (follower_id=? AND following_id=?))',
        [app, me, peer, peer, me]
      )
      await db.execute(
        "UPDATE conversations SET attributes=JSON_REMOVE(attributes,'$.replyConnected') WHERE app_id=? AND external_id=?",
        [app, 'direct:' + pairKey(me, peer)]
      )
      await cancelBetween(db, app, me, peer)
      await db.execute(
        "INSERT INTO doemet_actions(app_id,user_id,action_type,ref_id,target_id) VALUES (?,?,'remove',?,?) ON DUPLICATE KEY UPDATE created_at=NOW(3)",
        [app, me, peer, peer]
      )
      return { relationship: 'none' }
    })
  )
  api('POST', '/conversations', 'direct', ({ ctx, body }, reply) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      const peer = field(body.userId, 36)
      await lockUsers(db, app, [me, peer])
      await requireFriends(db, app, me, peer)
      const key = 'direct:' + pairKey(me, peer)
      const old = await one(
        db,
        'SELECT id FROM conversations WHERE app_id=? AND external_id=? AND deleted_at IS NULL',
        [app, key]
      )
      if (old) return old
      const id = uid()
      await db.execute(
        'INSERT INTO conversations(id,app_id,external_id,attributes,updated_at) VALUES (?,?,?,JSON_OBJECT(),NOW(3))',
        [id, app, key]
      )
      for (const user of [me, peer])
        await db.execute(
          'INSERT INTO conversation_members(id,app_id,conversation_id,user_id) VALUES (?,?,?,?)',
          [uid(), app, id, user]
        )
      reply.code(201)
      return { id }
    })
  )
  api('POST', '/conversations/:id/read', 'direct', async ({ ctx, params }) => {
    const peer = await participant(pool, ctx, params.id)
    if ((await relationship(pool, ctx.app, ctx.me, peer)) === 'blocked') fail(404, 'NOT_FOUND', '会话不可见')
    await pool.execute(
      `UPDATE conversation_members m JOIN conversations c ON m.app_id=c.app_id AND m.conversation_id=c.id
      SET m.last_read_at=c.last_message_at WHERE m.app_id=? AND m.user_id=? AND m.conversation_id=?`,
      [ctx.app, ctx.me, params.id]
    )
    return { read: true }
  })
  api('GET', '/conversations', 'direct', ({ ctx }) =>
    rows(
      pool,
      `SELECT c.id,other.user_id AS userId,c.last_message_at AS lastMessageAt FROM conversations c
    JOIN conversation_members m ON m.conversation_id=c.id AND m.app_id=c.app_id
    JOIN conversation_members other ON other.conversation_id=c.id AND other.user_id<>m.user_id AND other.app_id=c.app_id
    WHERE c.app_id=? AND m.user_id=? AND c.deleted_at IS NULL AND NOT EXISTS
    (SELECT 1 FROM user_blocks WHERE app_id=c.app_id AND ((blocker_id=m.user_id AND blocked_id=other.user_id) OR (blocker_id=other.user_id AND blocked_id=m.user_id)))
    ORDER BY c.last_message_at DESC`,
      [ctx.app, ctx.me]
    )
  )
  async function participant(db, { app, me }, id) {
    const members = await rows(
      db,
      `SELECT m.user_id AS userId FROM conversation_members m JOIN conversations c ON m.conversation_id=c.id AND c.app_id=m.app_id
      WHERE c.app_id=? AND c.id=? AND c.deleted_at IS NULL`,
      [app, id]
    )
    if (members.length !== 2 || !members.some((m) => m.userId === me)) fail(404, 'NOT_FOUND', '会话不可用')
    return members.find((m) => m.userId !== me).userId
  }
  api('GET', '/conversations/:id/messages', 'direct', async ({ ctx, params }) => {
    const other = await participant(pool, ctx, params.id)
    if ((await relationship(pool, ctx.app, ctx.me, other)) === 'blocked') fail(404, 'NOT_FOUND', '会话不可见')
    return rows(
      pool,
      `SELECT id,sender_id AS senderId,body,external_id AS externalId,sent_at AS sentAt,JSON_REMOVE(attributes,'$.fixture') AS attributes
      FROM direct_messages WHERE app_id=? AND conversation_id=? AND deleted_at IS NULL ORDER BY sent_at DESC,id DESC LIMIT 100`,
      [ctx.app, params.id]
    )
  })
  api('POST', '/conversations/:id/messages', 'direct', ({ ctx, body, params }, reply) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      const peer = await participant(db, ctx, params.id)
      await lockUsers(db, app, [me, peer])
      await requireFriends(db, app, me, peer)
      const id = params.id
      const text = field(body.body, 5000)
      if (body.type && body.type !== 'text') fail(422, 'UNSUPPORTED_TYPE', '当前私信支持文字')
      const external = field(body.externalId, 191, false) || null
      const chat = await one(
        db,
        'SELECT last_message_at AS lastSent FROM conversations WHERE id=? AND app_id=? FOR UPDATE',
        [id, app]
      )
      const old = await one(
        db,
        'SELECT id,sender_id,conversation_id,body FROM direct_messages WHERE app_id=? AND external_id=?',
        [app, external]
      )
      if (old) {
        if (old.sender_id !== me || old.conversation_id !== id || old.body !== text)
          fail(409, 'MESSAGE_REQUEST_REUSED', '重复编号内容不一致')
        return { id: old.id, body: text, externalId: external }
      }
      const messageId = uid()
      const sentAt = new Date(Math.max(Date.now(), Number(chat.lastSent) + 1))
      await db.execute(
        "INSERT INTO direct_messages(id,app_id,conversation_id,sender_id,body,sent_at,attributes,external_id) VALUES (?,?,?,?,?,?,JSON_OBJECT('type','text'),?)",
        [messageId, app, id, me, text, sentAt, external]
      )
      await db.execute('UPDATE conversations SET last_message_at=?,updated_at=NOW(3) WHERE id=? AND app_id=?', [
        sentAt,
        id,
        app
      ])
      await db.execute(
        'UPDATE conversation_members SET last_read_at=? WHERE app_id=? AND conversation_id=? AND user_id=?',
        [sentAt, app, id, me]
      )
      reply.code(201)
      return { id: messageId, externalId: external, body: text, sentAt }
    })
  )
}

export function groupRoutes(api, pool) {
  api('POST', '/groups', 'groups', ({ ctx, body }, reply) =>
    transaction(pool, async (db) => {
      const { app, me } = ctx
      const name = field(body.name, 60)
      const requestId = field(body.requestId, 128)
      if (!Array.isArray(body.memberIds) || body.memberIds.length > 100)
        fail(422, 'INVALID_MEMBERS', '请检查成员')
      const members = [...new Set(body.memberIds)].filter((id) => id !== me).sort()
      if (ctx.rules.groups === 'invite' && members.length < 2)
        fail(422, 'MEMBERS_REQUIRED', '请至少邀请两位好友')
      await lockUsers(db, app, [me, ...members])
      const key = digest(JSON.stringify([app, me, 'create_group', requestId]))
      const hash = digest(JSON.stringify([name, members]))
      const old = await one(db, 'SELECT result_id,digest FROM business_usages WHERE success_key=?', [key])
      if (old) {
        if (old.digest !== hash) fail(409, 'REQUEST_REUSED', '编号已被使用')
        return { groupId: old.result_id }
      }
      for (const peer of members) await requireFriends(db, app, me, peer)
      if (ctx.rules.groupFee || (body.expectedPrice !== undefined && body.expectedPrice !== 0))
        fail(409, 'PRICE_CHANGED', '当前只开放免费建群')
      const id = uid()
      await db.execute(
        "INSERT INTO chat_groups(id,app_id,name,color,updated_at) VALUES (?,?,?,'#8759BA',NOW(3))",
        [id, app, name]
      )
      for (const member of [me, ...members])
        await db.execute(
          'INSERT INTO chat_group_members(group_id,user_id,joined_seq,read_seq) VALUES (?,?,0,0)',
          [id, member]
        )
      await db.execute(
        "INSERT INTO business_usages(id,app_id,user_id,business_type,request_id,success_key,digest,result_id,outcome,price) VALUES (?,?,?,'create_group',?,?,?,?,'disabled',0)",
        [uid(), app, me, requestId, key, hash, id]
      )
      reply.code(201)
      return { groupId: id }
    })
  )
  for (const method of ['GET', 'POST']) {
    api(method, '/groups/:id/messages', 'groups', ({ ctx, body, params }, reply) =>
      transaction(pool, async (db) => {
        const group = await one(
          db,
          `SELECT g.id,g.last_seq,m.joined_seq FROM chat_groups g JOIN chat_group_members m ON m.group_id=g.id
        WHERE g.app_id=? AND g.id=? AND m.user_id=? AND g.status='active' FOR UPDATE`,
          [ctx.app, params.id, ctx.me]
        )
        if (!group) fail(403, 'FORBIDDEN', '没有群聊权限')
        if (method === 'GET')
          return rows(
            db,
            'SELECT id,seq,text,sender_id AS senderId FROM chat_group_messages WHERE group_id=? AND seq>? ORDER BY seq DESC LIMIT 100',
            [group.id, group.joined_seq]
          )
        const external = field(body.externalId, 128)
        const text = field(body.text, 5000)
        const hash = digest(JSON.stringify(['text', text]))
        const old = await one(
          db,
          'SELECT id,seq,digest FROM chat_group_messages WHERE group_id=? AND sender_id=? AND external_id=?',
          [group.id, ctx.me, external]
        )
        if (old) {
          if (old.digest !== hash || old.seq <= group.joined_seq) fail(409, 'REQUEST_REUSED', '不能复用该编号')
          return { id: old.id, seq: old.seq }
        }
        const id = uid()
        const seq = group.last_seq + 1
        await db.execute('UPDATE chat_groups SET last_seq=?,updated_at=NOW(3) WHERE id=?', [seq, group.id])
        await db.execute(
          "INSERT INTO chat_group_messages(id,group_id,sender_id,seq,external_id,digest,kind,text) VALUES (?,?,?,?,?,?,'text',?)",
          [id, group.id, ctx.me, seq, external, hash, text]
        )
        reply.code(201)
        return { id, seq }
      })
    )
  }
}
