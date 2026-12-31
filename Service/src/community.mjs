import { digest, fail, field, one, rows, uid, lockUsers, transaction, verifyPassword, relationship } from './core.mjs'
import { cancelBetween } from './letters.mjs'
import { messageText } from './rules.mjs'

// 进程只保存当前推流与信令。带封面的视频在推流中断后继续使用原房间和成员权限。
export function communityRoutes(api, pool, server, apple) {
  const rooms = new Map()
  const expired = (member) => Date.now() - member.seen > 25000
  // 暂离截止时间保存在原房间。重复离开、旁观设备和进程重启都不能延长倒计时。
  async function pauseVideo(room) {
    if (room.pausing) return room.pausing
    room.pausing = pool.execute(
      `UPDATE doemet_live_chat SET offline_until=NOW(3)+INTERVAL 60 SECOND
       WHERE room_id=? AND app_id=? AND offline_until IS NULL AND request_id LIKE 'video:%'`,
      [room.id, room.app]
    )
    try {
      await room.pausing
      if (rooms.get(room.id) === room) rooms.delete(room.id)
    } finally {
      room.pausing = null
    }
  }
  async function liveVideo(id) {
    const room = rooms.get(id)
    if (!room) return null
    if (!room.pausing && !expired(room.members.get(room.host))) return room
    if (room.coverId) await pauseVideo(room)
    return null
  }
  async function end(room) {
    await pool.execute('UPDATE doemet_live SET ended_at=NOW(3) WHERE app_id=? AND id=? AND ended_at IS NULL', [
      room.app,
      room.id
    ])
    rooms.delete(room.id)
  }
  async function sweep() {
    for (const room of rooms.values()) {
      if (expired(room.members.get(room.host))) {
        if (room.coverId) await pauseVideo(room)
        else await end(room)
        continue
      }
      for (const [key, member] of room.members) if (expired(member)) room.members.delete(key)
    }
    await pool.execute(
      `UPDATE doemet_live l JOIN doemet_live_chat c ON c.room_id=l.id
       SET l.ended_at=c.offline_until
       WHERE l.ended_at IS NULL AND c.offline_until<=NOW(3) AND c.request_id LIKE 'video:%'`
    )
  }
  // 推流信令不能跨进程恢复。只处理实际视频，预置封面房不参与超时清理。
  server.addHook('onReady', async () => {
    await pool.execute(
      `UPDATE doemet_live_chat c JOIN doemet_live l ON l.id=c.room_id
       LEFT JOIN doemet_live_members m ON m.room_id=c.room_id AND m.user_id=l.host_id
       SET c.offline_until=LEAST(NOW(3)+INTERVAL 60 SECOND,COALESCE(m.seen_at,l.started_at)+INTERVAL 85 SECOND)
       WHERE l.ended_at IS NULL AND c.request_id LIKE 'video:%' AND c.offline_until IS NULL`
    )
    await sweep()
  })
  const timer = setInterval(() => sweep().catch((err) => console.error('直播清理失败', err.code)), 5000)
  timer.unref()
  server.addHook('onClose', async () => clearInterval(timer))
  async function active(ctx, id) {
    const room = rooms.get(id)
    if (!room || room.app !== ctx.app || expired(room.members.get(room.host)))
      fail(410, 'ROOM_ENDED', '直播已结束')
    const activeHost = await one(
      pool,
      "SELECT l.id FROM doemet_live l JOIN User u ON u.appId=l.app_id AND u.id=l.host_id WHERE l.app_id=? AND l.id=? AND l.ended_at IS NULL AND u.status='active' AND u.deleted_at IS NULL",
      [ctx.app, id]
    )
    if (!activeHost) {
      rooms.delete(id)
      fail(410, 'ROOM_ENDED', '直播已结束')
    }
    if (room.banned.has(ctx.me) || (await relationship(pool, ctx.app, ctx.me, room.host)) === 'blocked')
      fail(403, 'CONTACT_DENIED', '不可进入')
    return room
  }
  // 列表、直达链接和发言共用相同的可见性条件。私有群聊只对指定账号可见。
  // video: 仅用于区分断流后的封面房。房主进房浏览不代表重新开播。
  const visibleRooms = `SELECT l.id,l.host_id AS hostId,l.title,u.displayName,u.avatarId,c.cover_id AS coverId,
    l.started_at AS startedAt,NOW(3) AS serverNow,c.offline_until AS offlineUntil,
    c.request_id LIKE 'video:%' AS videoCover,
    (c.room_id IS NULL OR EXISTS(SELECT 1 FROM doemet_live_members host WHERE host.room_id=c.room_id
      AND host.user_id=l.host_id AND host.banned=0 AND host.seen_at>NOW(3)-INTERVAL 25 SECOND)) AS hostOnline,
    m.muted, m.seen_at > NOW(3)-INTERVAL 25 SECOND AS present
    FROM doemet_live l JOIN User u ON u.appId=l.app_id AND u.id=l.host_id
    LEFT JOIN doemet_live_chat c ON c.room_id=l.id
    LEFT JOIN doemet_live_members m ON m.room_id=l.id AND m.user_id=?
    WHERE l.app_id=? AND l.ended_at IS NULL AND u.status='active' AND u.deleted_at IS NULL
      AND (c.offline_until IS NULL OR c.offline_until>NOW(3))
      AND (c.sample_for IS NULL OR c.sample_for=? OR c.public_since IS NOT NULL) AND COALESCE(m.banned,0)=0
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.app_id=l.app_id
        AND ((b.blocker_id=? AND b.blocked_id=u.id) OR (b.blocker_id=u.id AND b.blocked_id=?)))`
  async function chatRoom(db, { app, me }, id, lock = false) {
    const sql = visibleRooms + ' AND l.id=? AND c.room_id IS NOT NULL' + (lock ? ' FOR UPDATE' : '')
    const room = await one(db, sql, [me, app, me, me, me, id])
    if (!room) fail(410, 'ROOM_ENDED', '房间已关闭或不可访问')
    return room
  }
  async function roomViewCount(roomId, visitKey = null) {
    // 主播、信令和已计数的心跳只读。并发首次进房时由联合主键保证只新增一次。
    const state = await one(pool, `SELECT
      (SELECT COUNT(*) FROM doemet_live_views WHERE room_id=?) AS total,
      EXISTS(SELECT 1 FROM doemet_live_views WHERE room_id=? AND visit_key=?) AS counted`,
      [roomId, roomId, visitKey])
    if (!visitKey || state.counted) return Number(state.total)
    await pool.execute(
      `INSERT INTO doemet_live_views(room_id,visit_key) VALUES(?,?)
       ON DUPLICATE KEY UPDATE visit_key=visit_key`,
      [roomId, visitKey]
    )
    const current = await one(pool, 'SELECT COUNT(*) AS total FROM doemet_live_views WHERE room_id=?', [roomId])
    return Number(current.total)
  }
  api('GET', '/live', null, async ({ ctx: { app, me } }) => {
    for (const room of rooms.values()) {
      if (room.app === app && room.coverId && expired(room.members.get(room.host))) await pauseVideo(room)
    }
    const visible = await rows(pool, visibleRooms + ' ORDER BY l.started_at DESC,l.id DESC', [
      me,
      app,
      me,
      me,
      me
    ])
    const result = []
    for (const { videoCover, ...item } of visible) {
      const room = await liveVideo(item.id)
      if ((!room && !item.coverId) || room?.banned.has(me)) continue
      item.videoLive = Boolean(room)
      if (videoCover) item.hostOnline = Number(item.videoLive)
      result.push(item)
    }
    return result
  })
  // 数据库提交后才可建立信令会话。同一房主的重试必须等到这两步都完成。
  const opening = new Map()
  api('POST', '/live', null, async ({ ctx, body }) => {
    const key = ctx.app + ':' + ctx.me
    const previous = opening.get(key)
    const ready = Promise.withResolvers()
    opening.set(key, ready.promise)
    try {
      if (previous) await previous
      return await createRoom(ctx, body)
    } finally {
      ready.resolve()
      if (opening.get(key) === ready.promise) opening.delete(key)
    }
  })
  async function createRoom(ctx, body) {
    const { app, me } = ctx
    const title = field(body.title, 120)
    const id = uid()
    const video = body.mode !== 'chat'
    const legacy = body.mode == null && body.coverId == null && body.requestId == null
    if (!legacy && !['video', 'chat'].includes(body.mode)) fail(422, 'VALIDATION_ERROR', '未知房间类型')
    let coverId = null
    let requestId
    if (!legacy) {
      coverId = field(body.coverId, 36)
      requestId = field(body.requestId, video ? 122 : 128)
      if (/^video:/i.test(requestId)) fail(422, 'VALIDATION_ERROR', '请求编号无效')
      if (video) requestId = 'video:' + requestId
    }
    const created = await transaction(pool, async db => {
      await lockUsers(db, app, [me])
      if (coverId) {
        const previous = await one(
          db,
          `SELECT l.id,l.title,l.ended_at,c.cover_id,c.offline_until<=NOW(3) AS expired FROM doemet_live_chat c
          JOIN doemet_live l ON l.id=c.room_id AND l.app_id=c.app_id AND l.host_id=c.host_id
          WHERE c.app_id=? AND c.host_id=? AND c.request_id=?`,
          [app, me, requestId]
        )
        if (previous) {
          if (previous.title !== title || previous.cover_id !== coverId)
            fail(409, 'REQUEST_REUSED', '请勿重复提交')
          if (previous.ended_at || previous.expired) fail(410, 'ROOM_ENDED', '房间已关闭')
          return { id: previous.id }
        }
        const cover = await one(
          db,
          `SELECT id FROM Media WHERE appId=? AND ownerId=? AND id=? AND status='active' AND deletedAt IS NULL
            AND mime IN ('image/jpeg','image/png','image/webp','image/avif') FOR UPDATE`,
          [app, me, coverId]
        )
        if (!cover) fail(422, 'INVALID_IMAGE', '请选择自己的封面图')
      }
      if (video) {
        await db.execute(
          'UPDATE doemet_live SET ended_at=NOW(3) WHERE app_id=? AND host_id=? AND ended_at IS NULL AND id NOT IN (SELECT room_id FROM doemet_live_chat)',
          [app, me]
        )
      }
      await db.execute('INSERT INTO doemet_live(id,app_id,host_id,title) VALUES(?,?,?,?)', [id, app, me, title])
      if (coverId) {
        await db.execute(
          'INSERT INTO doemet_live_chat(room_id,app_id,host_id,cover_id,request_id) VALUES(?,?,?,?,?)',
          [id, app, me, coverId, requestId]
        )
      }
      if (!video) return { id }
      const host = await one(db, 'SELECT displayName,avatarId FROM User WHERE appId=? AND id=?', [app, me])
      return { id, host }
    })
    // 只在首次创建已提交后开始推流，重复请求不重置观众、信令或已离线的房间。
    if (!created.host) return { id: created.id, videoLive: Boolean(await liveVideo(created.id)), coverId }
    for (const room of rooms.values()) {
      if (room.app !== app || room.host !== me) continue
      if (room.coverId) await pauseVideo(room)
      else rooms.delete(room.id)
    }
    startVideo(ctx, { id, title, coverId, ...created.host })
    return { id, videoLive: true, coverId }
  }
  function startVideo({ app, me }, info, visit) {
    const { id, title, coverId, displayName, avatarId } = info
    const members = new Map([[me, { id: me, displayName, avatarId, visit, seen: Date.now(), queue: [] }]])
    rooms.set(id, {
      id, title, app, coverId, host: me, avatarId, members, startedAt: info.startedAt || new Date(),
      banned: new Set(), muted: new Set()
    })
  }
  api('POST', '/live/:id/sync', null, async ({ ctx, params, body }) => {
    const { app, me } = ctx
    // 连接重启可更换 visitId，页面未离开时 viewId 不变。旧客户端沿用连接编号。
    const visit = field(body.visitId, 64, false)
    const view = field(body.viewId, 64, false) || visit
    const visitKey = digest(me + ':' + view)
    const stream = await liveVideo(params.id)
    // 同一账号可在另一台设备上浏览。仅推流端更新主播的会话和心跳、取走应答信令。
    const browsing = stream?.host === me && body.broadcasting === false
    if (browsing && body.signal) fail(403, 'CONTACT_DENIED', '浏览端不能发送主播信令')
    if (stream?.host === me && body.broadcasting === true && !body.signal) {
      const currentVisit = stream.members.get(me).visit
      if (currentVisit && currentVisit !== visit) fail(409, 'LIVE_ACTIVE', '其他设备正在直播')
    }
    let stored
    if (!stream || stream.coverId) {
      stored = await chatRoom(pool, ctx, params.id)
      if (!stream && body.signal) {
        if (!stored.videoCover) fail(422, 'VALIDATION_ERROR', '群聊不接收视频信令')
        // 断流时在途的信令无需重试，下一次同步仍能继续收发房间消息。
        return { sent: false, videoLive: false, coverId: stored.coverId, viewCount: await roomViewCount(stored.id) }
      }
    }
    if (stored && !body.signal && !browsing) {
      await pool.execute(
        `INSERT INTO doemet_live_members(room_id,user_id,visit_id,seen_at) VALUES(?,?,?,NOW(3))
        ON DUPLICATE KEY UPDATE visit_id=?,seen_at=IF(banned,NULL,NOW(3))`,
        [stored.id, me, visit, visit]
      )
    }
    if (!stream) {
      const { videoCover, ...room } = stored
      const members = await rows(
        pool,
        `SELECT u.id,u.displayName,u.avatarId,m.muted FROM doemet_live_members m
        JOIN User u ON u.id=m.user_id AND u.appId=? WHERE m.room_id=? AND m.seen_at>NOW(3)-INTERVAL 25 SECOND
        AND m.banned=0 AND u.status='active' AND u.deleted_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.app_id=u.appId
          AND ((b.blocker_id=? AND b.blocked_id=u.id) OR (b.blocker_id=u.id AND b.blocked_id=?)))`,
        [app, room.id, me, me]
      )
      if (!members.some((m) => m.id === me)) fail(403, 'FORBIDDEN', '已离开房间')
      const visible = room.hostId === me ? members : members.filter((m) => m.id === me)
      const hostOnline = Number(!videoCover && members.some(member => member.id === room.hostId))
      const viewCount = await roomViewCount(room.id, room.hostId === me ? null : visitKey)
      return { ...room, videoLive: false, hostOnline, viewCount, members: visible, memberCount: members.length, signals: [] }
    }
    const room = stored ? stream : await active(ctx, params.id)
    if (room.banned.has(me)) fail(403, 'CONTACT_DENIED', '不可进入')
    const host = room.host === me
    let member = room.members.get(me)
    if (!member) {
      if (body.signal) fail(422, 'VALIDATION_ERROR', '请先进入直播间')
      const person = await one(pool, 'SELECT displayName,avatarId FROM User WHERE appId=? AND id=?', [app, me])
      member = { id: me, ...person, queue: [], joined: uid() }
      if (stored?.muted) room.muted.add(me)
      room.members.set(me, member)
    }
    if (!body.signal && !browsing) {
      // 同一观众重新连接需要新的视频协商，旧会话的离开通知不能移除新会话。
      if (!host && member.visit !== undefined && member.visit !== visit) {
        member.joined = uid()
        member.queue = []
      }
      member.visit = visit
      member.seen = Date.now()
    }
    if (host && !browsing) {
      const blocked = await rows(
        pool,
        'SELECT IF(blocker_id=?,blocked_id,blocker_id) AS id FROM user_blocks WHERE app_id=? AND (blocker_id=? OR blocked_id=?)',
        [me, app, me, me]
      )
      for (const peer of blocked) room.members.delete(peer.id)
    }
    if (body.signal) {
      const { to, type, sdp } = body.signal
      const dest = room.members.get(to)
      if (
        !dest ||
        to === me ||
        (host ? type !== 'offer' : type !== 'answer' || to !== room.host) ||
        typeof sdp !== 'string' ||
        sdp.length > 14000
      )
        fail(422, 'VALIDATION_ERROR', '无效信令')
      const viewCount = await roomViewCount(room.id)
      dest.queue = dest.queue.filter((msg) => msg.from !== me)
      dest.queue.push({ from: me, type, sdp })
      return { sent: true, videoLive: true, coverId: room.coverId, viewCount }
    }
    const viewCount = await roomViewCount(room.id, host ? null : visitKey)
    const members = []
    for (const other of room.members.values()) {
      if (expired(other)) continue
      if (host || other.id === room.host || other.id === me)
        members.push({
          id: other.id,
          displayName: other.displayName,
          avatarId: other.avatarId,
          muted: room.muted.has(other.id),
          joined: other.joined
        })
    }
    return {
      id: room.id,
      serverNow: new Date(),
      startedAt: stored?.startedAt || room.startedAt,
      offlineUntil: null,
      hostId: room.host,
      videoLive: true,
      coverId: room.coverId,
      hostOnline: 1,
      viewCount,
      displayName: room.members.get(room.host).displayName,
      avatarId: room.avatarId,
      memberCount: room.members.size,
      title: room.title,
      members,
      signals: browsing ? [] : member.queue.splice(0).filter((s) => room.members.has(s.from))
    }
  })
  api('POST', '/live/:id/control', null, async ({ ctx, params, body }) => {
    const stream = await liveVideo(params.id)
    if (!stream || stream.coverId) {
      const room = await chatRoom(pool, ctx, params.id)
      if (body.action === 'resume') {
        if (ctx.me !== room.hostId) fail(403, 'CONTACT_DENIED', '仅主播可以恢复直播')
        if (!room.videoCover) fail(422, 'INVALID_ACTION', '不是暂离的直播')
        const visit = field(body.visitId, 64)
        if (stream?.members.get(ctx.me)?.visit === visit) {
          return { id: room.id, videoLive: true, startedAt: room.startedAt, coverId: room.coverId }
        }
        // 锁定房主后再次校验期限。两个设备同时恢复时只允许一个取得推流权。
        await transaction(pool, async db => {
          await lockUsers(db, ctx.app, [ctx.me])
          const activeRoom = await one(db,
            `SELECT l.id FROM doemet_live l JOIN doemet_live_chat c ON l.id=c.room_id
             WHERE l.app_id=? AND l.host_id=? AND l.ended_at IS NULL
             AND c.request_id LIKE 'video:%' AND c.offline_until IS NULL LIMIT 1`, [ctx.app, ctx.me])
          if (activeRoom) fail(409, 'LIVE_ACTIVE', '其他设备正在直播')
          const [result] = await db.execute(
            `UPDATE doemet_live_chat c JOIN doemet_live l ON l.id=c.room_id SET c.offline_until=NULL
             WHERE c.app_id=? AND c.room_id=? AND c.host_id=? AND l.ended_at IS NULL AND c.offline_until>NOW(3)`,
            [ctx.app, room.id, ctx.me]
          )
          if (!result.affectedRows) fail(410, 'ROOM_ENDED', '恢复时间已过')
        })
        startVideo(ctx, room, visit)
        return { id: room.id, videoLive: true, startedAt: room.startedAt, coverId: room.coverId }
      }
      if (body.action === 'leave' || body.action === 'pause') {
        const pause = body.action === 'pause'
        if (pause && ctx.me !== room.hostId) fail(403, 'CONTACT_DENIED', '仅主播可以暂离')
        if (pause && !room.videoCover) fail(422, 'INVALID_ACTION', '不是视频直播')
        if (stream?.host === ctx.me && body.broadcasting === false) return { left: true }
        // 快速重进时，旧页面的离开请求不能让新会话离线。
        const member = stream?.members.get(ctx.me)
        const visit = field(body.visitId ?? member?.visit, 64, pause)
        if (pause && member?.visit && member.visit !== visit) fail(409, 'LIVE_ACTIVE', '其他设备正在直播')
        await pool.execute(
          'UPDATE doemet_live_members SET seen_at=NULL WHERE room_id=? AND user_id=? AND visit_id=?',
          [room.id, ctx.me, visit]
        )
        if (member && (member.visit === undefined || member.visit === visit)) {
          if (stream.host === ctx.me) await pauseVideo(stream)
          else stream.members.delete(ctx.me)
        }
        if (pause) {
          const { offlineUntil, serverNow } = await chatRoom(pool, ctx, params.id)
          return { paused: true, offlineUntil, serverNow }
        }
        return { left: true }
      }
      if (ctx.me !== room.hostId) fail(403, 'CONTACT_DENIED', '仅房主可管理')
      if (body.action === 'end') {
        // 暂离卡片和推流页分别绑定本次截止时间、连接编号。旧设备不得结束已恢复的直播。
        if (body.offlineUntil != null) {
          const deadline = new Date(field(body.offlineUntil, 32))
          if (!Number.isFinite(+deadline)) fail(422, 'VALIDATION_ERROR', '暂离时间无效')
          const [result] = await pool.execute(
            `UPDATE doemet_live l JOIN doemet_live_chat c ON l.id=c.room_id SET l.ended_at=NOW(3)
             WHERE l.app_id=? AND l.id=? AND l.host_id=? AND l.ended_at IS NULL AND c.offline_until=?`,
            [ctx.app, room.id, ctx.me, deadline]
          )
          if (!result.affectedRows) fail(409, 'LIVE_ACTIVE', '直播状态已改变')
          return { ended: true }
        }
        const currentVisit = stream?.members.get(ctx.me)?.visit
        if (body.visitId && currentVisit && body.visitId !== currentVisit)
          fail(409, 'LIVE_ACTIVE', '其他设备正在直播')
        await end({ id: room.id, app: ctx.app })
        return { ended: true }
      }
      if (!['kick', 'mute', 'unmute'].includes(body.action)) fail(422, 'INVALID_ACTION', '无效操作')
      const target = field(body.target, 36).toLowerCase()
      if (target === ctx.me) fail(422, 'INVALID_ACTION', '无效操作')
      const action = body.action === 'kick' ? 'banned=1,seen_at=NULL' : 'muted=?'
      const args = [room.id, target]
      if (body.action !== 'kick') args.unshift(body.action === 'mute')
      const [result] = await pool.execute(
        'UPDATE doemet_live_members SET ' +
          action +
          ' WHERE room_id=? AND user_id=? AND banned=0 AND seen_at>NOW(3)-INTERVAL 25 SECOND',
        args
      )
      if (!result.affectedRows) fail(404, 'NOT_FOUND', '成员不可用')
      if (stream) {
        if (body.action === 'kick') {
          stream.banned.add(target)
          stream.members.delete(target)
        } else if (body.action === 'mute') stream.muted.add(target)
        else stream.muted.delete(target)
      }
      return { updated: true }
    }
    const room = await active(ctx, params.id)
    if (body.action === 'leave' && ctx.me !== room.host) {
      room.members.delete(ctx.me)
      return { left: true }
    }
    if (ctx.me !== room.host) fail(403, 'CONTACT_DENIED', '仅限主播操作')
    if (body.action === 'end') {
      await end(room)
      return { ended: true }
    }
    const target = body.target
    if (target === ctx.me || !room.members.has(target)) fail(404, 'NOT_FOUND', '成员不可用')
    if (body.action === 'kick') {
      room.banned.add(target)
      room.members.delete(target)
    } else if (body.action === 'mute') room.muted.add(target)
    else if (body.action === 'unmute') room.muted.delete(target)
    else fail(422, 'INVALID_ACTION', '无效操作')
    return { updated: true }
  })
  async function checkRoom(ctx, id, sending = false, db = pool) {
    if (id === 'world') return
    const stream = await liveVideo(id)
    if (!stream || stream.coverId) {
      const chat = await chatRoom(db, ctx, id, sending)
      if (!chat.present || (sending && chat.muted)) fail(403, 'FORBIDDEN', '请先加入房间或等待解除禁言')
      return
    }
    const room = await active(ctx, id)
    if (!room.members.has(ctx.me) || (sending && room.muted.has(ctx.me))) fail(403, 'FORBIDDEN', '暂不可用')
  }
  // 开放前的用户发言仍只对原账号可见。交接内容同时核对作者和导入标识。
  const visibleMessages = ` FROM doemet_plaza p JOIN User u ON u.appId=p.app_id AND u.id=p.author_id
    JOIN User viewer ON viewer.appId=p.app_id AND viewer.id=?
    LEFT JOIN doemet_live_chat c ON c.app_id=p.app_id AND c.room_id=p.room_id
    WHERE p.app_id=? AND p.hidden_at IS NULL AND u.deleted_at IS NULL AND u.status='active'
    AND (p.room_id<>'world' OR JSON_EXTRACT(u.attributes,'$.handoff') IS NULL OR viewer.attributes->>'$.fixture'='true'
      OR (p.request_id LIKE 'handoff:world:%' AND u.attributes->>'$.handoff'='true'))
    AND (c.sample_for IS NULL OR c.sample_for=viewer.id OR (c.public_since IS NOT NULL AND
      (p.created_at>=c.public_since OR (p.request_id LIKE 'handoff:room:%' AND u.attributes->>'$.handoff'='true'))))
    AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE b.app_id=p.app_id AND
      ((b.blocker_id=viewer.id AND b.blocked_id=u.id) OR (b.blocker_id=u.id AND b.blocked_id=viewer.id)))`
  api('GET', '/plaza', null, async ({ ctx, query }) => {
    const room = query.room || 'world'
    await checkRoom(ctx, room)
    const list = await rows(
      pool,
      `SELECT p.id,p.author_id AS authorId,u.displayName,u.avatarId,p.body,p.mime,p.created_at AS createdAt,
       IF(u.attributes->>'$.handoff'='true' AND COALESCE(viewer.attributes->>'$.fixture','false')<>'true',1,0) AS profileOnly` +
        visibleMessages +
        ' AND p.room_id=? ORDER BY p.created_at DESC,p.id DESC LIMIT 80',
      [ctx.me, ctx.app, room]
    )
    return list.reverse()
  })
  api('GET', '/plaza/:id/audio', null, async ({ ctx, params }, reply) => {
    const item = await one(
      pool,
      'SELECT p.room_id AS room,p.audio,p.mime' + visibleMessages + ' AND p.id=? AND p.audio IS NOT NULL',
      [ctx.me, ctx.app, params.id]
    )
    if (!item) fail(404, 'NOT_FOUND', '语音不可用')
    await checkRoom(ctx, item.room)
    reply.type(item.mime)
    return item.audio
  })
  api('POST', '/plaza', null, async (req) => {
    const { ctx, body, query } = req
    const { app, me } = ctx
    const room = query.room || 'world'
    let audio = null,
      mime = null,
      text = ''
    const requestId = field(query.requestId || body.requestId, 128)
    if (req.isMultipart()) {
      const file = await req.file()
      if (!file || room !== 'world') fail(422, 'INVALID_AUDIO', '仅广场可发送语音')
      audio = await file.toBuffer()
      if (file.file.truncated) fail(413, 'INVALID_AUDIO', '语音过大')
      if (audio.subarray(0, 4).toString('hex') === '1a45dfa3') mime = 'audio/webm'
      if (audio.subarray(0, 4).toString() === 'OggS') mime = 'audio/ogg'
      if (audio.subarray(4, 8).toString() === 'ftyp') mime = 'audio/mp4'
      if (
        audio.length > 44 &&
        audio.subarray(0, 4).toString() === 'RIFF' &&
        audio.subarray(8, 12).toString() === 'WAVE'
      )
        mime = 'audio/wav'
      if (!mime || file.mimetype !== mime) fail(422, 'INVALID_AUDIO', '录音格式不支持')
    } else text = messageText(body.body, 500)
    return transaction(pool, async (db) => {
      await lockUsers(db, app, [me])
      await checkRoom(ctx, room, true, db)
      const old = await one(
        db,
        'SELECT id,room_id,body,mime,audio FROM doemet_plaza WHERE app_id=? AND author_id=? AND request_id=?',
        [app, me, requestId]
      )
      if (old) {
        if (
          old.body !== text ||
          old.room_id !== room ||
          old.mime !== mime ||
          (audio && !audio.equals(old.audio))
        )
          fail(409, 'REQUEST_REUSED', '请勿重复提交')
        return { id: old.id }
      }
      const id = uid()
      await db.execute(
        'INSERT INTO doemet_plaza(id,app_id,author_id,room_id,request_id,body,audio,mime) VALUES (?,?,?,?,?,?,?,?)',
        [id, app, me, room, requestId, text, audio, mime]
      )
      return { id }
    })
  })
  api('POST', '/users/me/delete', null, async ({ ctx, body }) => {
    const { app, me } = ctx
    const auth = await one(
      pool,
      "SELECT subject,provider,passwordHash FROM Identity WHERE appId=? AND userId=? AND provider IN ('email','apple') ORDER BY provider LIMIT 1",
      [app, me]
    )
    if (!auth || body.confirm !== true) fail(403, 'INVALID_CONFIRMATION', '无法确认账号')
    if (auth.provider === 'apple') {
      const subject = await apple.verify(ctx, body, 'delete:' + me)
      if (subject !== auth.subject) fail(403, 'INVALID_CONFIRMATION', '无法确认账号')
    } else if (typeof body.password !== 'string' || body.password.length > 128 ||
      !(await verifyPassword(body.password, auth.passwordHash))) {
      fail(403, 'INVALID_CONFIRMATION', '无法确认账号')
    }
    return transaction(pool, async (db) => {
      await lockUsers(db, app, [me])
      const peers = await rows(
        db,
        "SELECT DISTINCT IF(sender_id=?,recipient_id,sender_id) AS peer FROM doemet_letters WHERE app_id=? AND (recipient_id=? OR sender_id=?) AND status='travelling'",
        [me, app, me, me]
      )
      for (const { peer } of peers) await cancelBetween(db, app, me, peer)
      const id = uid()
      await db.execute(
        "INSERT INTO Ticket(id,appId,kind,reporterId,targetType,targetId,reason,detail,updatedAt) VALUES(?,?,'deletion',?,'user',?,'Account deletion','',NOW(3))",
        [id, app, me, me]
      )
      await db.execute(
        "UPDATE connection_requests SET status='cancelled',pending_key=NULL,updated_at=NOW(3) WHERE app_id=? AND (sender_id=? OR recipient_id=?) AND status='pending'",
        [app, me, me]
      )
      await db.execute(
        'UPDATE doemet_live SET ended_at=NOW(3) WHERE app_id=? AND host_id=? AND ended_at IS NULL',
        [app, me]
      )
      await db.execute("UPDATE User SET status='inactive',updatedAt=NOW(3) WHERE appId=? AND id=?", [app, me])
      await db.execute('UPDATE UserSession SET revokedAt=NOW(3) WHERE appId=? AND userId=?', [app, me])
      return { id, status: 'pending' }
    })
  })
}
