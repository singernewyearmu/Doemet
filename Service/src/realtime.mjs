import { WebSocketServer, WebSocket } from 'ws'
import { digest, fail, field, one, rows, token, uid } from './core.mjs'

async function unread(db, { app, me }) {
  return one(
    db,
    `SELECT
    (SELECT COUNT(*) FROM direct_messages d JOIN conversation_members m ON m.app_id=d.app_id AND m.conversation_id=d.conversation_id
      JOIN conversations c ON c.app_id=d.app_id AND c.id=d.conversation_id
      WHERE d.app_id=? AND m.user_id=? AND d.sender_id<>? AND d.deleted_at IS NULL AND c.deleted_at IS NULL
      AND (m.last_read_at IS NULL OR d.sent_at>m.last_read_at)
      AND NOT EXISTS (SELECT 1 FROM user_blocks b WHERE b.app_id=d.app_id AND ((b.blocker_id=m.user_id AND b.blocked_id=d.sender_id)
        OR (b.blocked_id=m.user_id AND b.blocker_id=d.sender_id)))) AS direct,
    (SELECT COUNT(*) FROM notifications WHERE app_id=? AND user_id=? AND dismissed_at IS NULL AND read_at IS NULL) AS notifications`,
    [app, me, me, app, me]
  )
}

export function realtimeRoutes(server, api, pool) {
  const tickets = new Map()
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false })
  const path = '/api/v2/realtime'
  api('GET', '/notifications', 'realtime', ({ ctx }) =>
    rows(
      pool,
      `SELECT id,type,title,body,target_type AS targetType,target_id AS targetId,
    created_at AS createdAt,read_at AS readAt FROM notifications WHERE app_id=? AND user_id=? AND dismissed_at IS NULL
    ORDER BY created_at DESC LIMIT 100`,
      [ctx.app, ctx.me]
    )
  )
  api('POST', '/notifications/:id/read', 'realtime', async ({ ctx, params }) => {
    const result = await rows(
      pool,
      'UPDATE notifications SET read_at=COALESCE(read_at,NOW(3)) WHERE app_id=? AND user_id=? AND id=? AND dismissed_at IS NULL',
      [ctx.app, ctx.me, params.id]
    )
    if (!result.affectedRows) fail(404, 'NOT_FOUND', '通知不存在')
    return { read: true }
  })
  api('GET', '/realtime/unread', 'realtime', ({ ctx }) => unread(pool, ctx))
  api('POST', '/realtime/ticket', 'realtime', async ({ ctx, body }) => {
    if (ctx.rules.realtime !== 'on') fail(403, 'FEATURE_DISABLED', '实时同步未开启')
    const device = field(body.deviceId, 128)
    for (const [hash, old] of tickets) {
      if (old.expires <= Date.now() || (old.session === ctx.session && old.device === device)) tickets.delete(hash)
    }
    const ticket = token()
    tickets.set(digest(ticket), {
      app: ctx.app,
      me: ctx.me,
      session: ctx.session,
      device,
      expires: Date.now() + 30000
    })
    return { path, ticket, expiresIn: 30, channels: ['direct', 'notifications'] }
  })

  async function valid(grant) {
    return one(
      pool,
      `SELECT s.id FROM UserSession s JOIN User u ON u.appId=s.appId AND u.id=s.userId JOIN App a ON a.id=s.appId
      JOIN AppFeature f ON f.appId=a.id AND f.key='realtime' WHERE s.id=? AND s.appId=? AND s.userId=? AND s.revokedAt IS NULL
      AND s.expiresAt>NOW(3) AND s.accessUntil>NOW(3) AND u.status='active' AND u.deleted_at IS NULL AND a.active=1
      AND f.enabled=1 AND f.config->>'$.value'='on'`,
      [grant.session, grant.app, grant.me]
    )
  }

  // 只接受一次性票据，查询参数和连接消息均不作为业务写入入口。
  server.server.on('upgrade', async (req, socket, head) => {
    socket.on('error', () => socket.destroy())
    const match = /^rt\.([\w-]{43})$/.exec(req.headers['sec-websocket-protocol'] || '')
    if (req.url !== path || !match) return socket.destroy()
    const hash = digest(match[1])
    const grant = tickets.get(hash)
    tickets.delete(hash)
    try {
      if (!grant || grant.expires <= Date.now() || !(await valid(grant))) {
        return socket.end('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n')
      }
      sockets.handleUpgrade(req, socket, head, (client) => {
        client.grant = grant
        client.pending = new Set()
        client.on('error', () => client.terminate())
        client.on('message', (buffer, binary) => {
          try {
            const message = JSON.parse(buffer.toString())
            if (binary || message.type !== 'ack' || typeof message.eventId !== 'string') return client.close(1008)
            client.pending.delete(message.eventId)
          } catch {
            client.close(1008)
          }
        })
        update(client)
      })
    } catch {
      socket.destroy()
    }
  })

  // 本机单进程按已提交的数据库记录同步未读数，不向连接推送正文和图片。
  async function update(client) {
    if (client.readyState !== WebSocket.OPEN || client.busy) return
    client.busy = true
    try {
      if (!(await valid(client.grant))) return client.close(1008)
      const counts = await unread(pool, client.grant)
      const snapshot = JSON.stringify(counts)
      if (client.snapshot === snapshot) return
      if (client.pending.size >= 128 || client.bufferedAmount > 65536) return client.close(1013)
      const eventId = uid()
      client.pending.add(eventId)
      client.snapshot = snapshot
      client.send(JSON.stringify({ type: 'unread.changed', eventId, data: counts }))
    } catch {
      client.close(1011)
    } finally {
      client.busy = false
    }
  }
  const timer = setInterval(() => {
    for (const [key, grant] of tickets) if (grant.expires <= Date.now()) tickets.delete(key)
    for (const client of sockets.clients) update(client)
  }, 2000)
  timer.unref()
  server.addHook('preClose', async () => {
    clearInterval(timer)
    for (const client of sockets.clients) client.terminate()
    sockets.close()
  })
}
