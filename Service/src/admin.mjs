import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import ejs from 'ejs'
import { production } from './production.mjs'
import { digest, fail, one, root, rows, token, transaction, uid, verifyPassword } from './core.mjs'

const views = resolve(root, 'views')
const template = ejs.compile(readFileSync(resolve(views, 'admin.ejs'), 'utf8'))
const render = (data) => template({ ...data, environment: production ? '正式环境' : '本机开发' })
const style = readFileSync(resolve(views, 'admin.css'), 'utf8')
const cookieOptions = { path: '/admin', httpOnly: true, sameSite: 'strict', secure: !!production }
const sessionSql = `SELECT s.adminId,s.appId,s.version,a.email,p.name,p.publicId,p.revision
  FROM AdminSession s JOIN Admin a ON s.adminId=a.id JOIN App p ON p.id=s.appId
  WHERE s.hash=? AND s.revokedAt IS NULL AND s.expiresAt>NOW(3) AND a.active=1 AND a.role='PLATFORM'
  AND p.active=1 AND p.publicId='83293368'`

function checkForm(req, csrf) {
  const expected = production?.origin ?? 'http://127.0.0.1:' + req.raw.socket.localPort
  if (
    req.headers.origin !== expected ||
    !req.headers['content-type']?.startsWith('application/x-www-form-urlencoded') ||
    !csrf ||
    req.body?.csrf !== csrf
  )
    fail(403, 'INVALID_FORM', '请求已失效，请刷新页面')
}

export function adminRoutes(server, pool) {
  server.get('/', async (_req, reply) => reply.redirect('/admin'))
  server.get('/admin/style.css', async (_req, reply) => reply.type('text/css').send(style))
  function loginForm(reply, error = '') {
    const csrf = token()
    reply.setCookie('loginNonce', csrf, { ...cookieOptions, maxAge: 600 })
    return reply.type('text/html').send(render({ session: null, csrf, error }))
  }
  server.get('/admin/login', async (_req, reply) => loginForm(reply))
  server.post('/admin/login', { config: { rateLimit: { max: 15, timeWindow: 60000 } } }, async (req, reply) => {
    checkForm(req, req.cookies.loginNonce)
    const admin = await one(
      pool,
      `SELECT a.id,a.passwordHash,p.id AS appId FROM Admin a JOIN App p ON p.publicId='83293368'
      WHERE a.email=? AND a.active=1 AND a.role='PLATFORM' AND p.active=1`,
      [req.body.email || '']
    )
    if (!(await verifyPassword(req.body.password || '', admin?.passwordHash))) {
      return loginForm(reply.code(401), '邮箱或密码不正确，请重试')
    }
    const sid = token()
    await pool.execute(
      'INSERT INTO AdminSession(hash,adminId,appId,expiresAt) VALUES (?,?,?,NOW(3)+INTERVAL 8 HOUR)',
      [digest(sid), admin.id, admin.appId]
    )
    reply.clearCookie('loginNonce', cookieOptions)
    reply.setCookie('sid', sid, { ...cookieOptions, maxAge: 28800 })
    return reply.redirect('/admin/dashboard', 303)
  })

  for (const path of ['/admin', '/admin/', '/admin/dashboard']) {
    server.get(path, async (req, reply) => {
      const sid = req.cookies.sid || ''
      const session = await one(pool, sessionSql, [digest(sid)])
      if (!session) return reply.redirect('/admin/login')
      const app = session.appId
      const [users, stats, bottles, tickets, audit, features] = await Promise.all([
        rows(
          pool,
          `SELECT u.displayName,u.status,u.createdAt,u.attributes->>'$.fixture' AS imported,COALESCE(w.balance,0) AS balance
          FROM User u LEFT JOIN wallets w ON w.app_id=u.appId AND w.user_id=u.id AND w.currency='COIN'
          WHERE u.appId=? AND u.deleted_at IS NULL ORDER BY u.createdAt DESC LIMIT 20`,
          [app]
        ),
        one(
          pool,
          `SELECT (SELECT COUNT(*) FROM User WHERE appId=? AND deleted_at IS NULL) AS users,
          (SELECT COUNT(*) FROM conversations WHERE app_id=? AND deleted_at IS NULL) AS chats,
          (SELECT COUNT(*) FROM doemet_letters WHERE app_id=? AND status='travelling') AS travelling,
          (SELECT COUNT(*) FROM doemet_letters WHERE app_id=? AND status='arrived') AS arrived,
          (SELECT COUNT(*) FROM doemet_bottles WHERE app_id=? AND status='pending') AS pending,
          (SELECT COUNT(*) FROM doemet_bottles WHERE app_id=? AND status='published') AS published`,
          Array(6).fill(app)
        ),
        rows(
          pool,
          `SELECT b.id,b.topic,b.body,b.media_id AS media,u.displayName FROM doemet_bottles b
          JOIN User u ON u.id=b.user_id AND u.appId=b.app_id WHERE b.app_id=? AND b.status='pending'
          ORDER BY b.created_at LIMIT 50`,
          [app]
        ),
        rows(
          pool,
          "SELECT id,targetType,targetId,reason,detail FROM Ticket WHERE appId=? AND status='pending' ORDER BY createdAt LIMIT 50",
          [app]
        ),
        rows(
          pool,
          'SELECT action,createdAt,detail FROM AuditLog WHERE appId=? ORDER BY createdAt DESC LIMIT 10',
          [app]
        ),
        rows(pool, 'SELECT f.key AS name,f.config FROM AppFeature f WHERE f.appId=? AND f.enabled=1', [app])
      ])
      const rules = Object.fromEntries(features.map((f) => [f.name, f.config.value]))
      return reply
        .type('text/html')
        .send(render({ csrf: digest('csrf:' + sid), session, users, stats, bottles, tickets, audit, rules }))
    })
  }

  server.get('/admin/files/:appId/:id', async (req, reply) => {
    const session = await one(pool, sessionSql, [digest(req.cookies.sid || '')])
    if (session?.appId !== req.params.appId) fail(403, 'FORBIDDEN', '无访问权限')
    const file = await one(
      pool,
      `SELECT m.mime,d.data FROM Media m JOIN MediaBlob d ON d.appId=m.appId AND d.hash=m.hash
      JOIN doemet_bottles b ON b.app_id=m.appId AND b.media_id=m.id AND b.status='pending'
      WHERE m.appId=? AND m.id=? AND m.deletedAt IS NULL AND m.status='active'`,
      [session.appId, req.params.id]
    )
    if (!file) fail(404, 'NOT_FOUND', '图片不可见')
    return reply.type(file.mime).send(file.data)
  })

  server.post('/admin/logout', async (req, reply) => {
    const sid = req.cookies.sid || ''
    checkForm(req, digest('csrf:' + sid))
    await pool.execute('UPDATE AdminSession SET revokedAt=NOW(3) WHERE hash=?', [digest(sid)])
    reply.clearCookie('sid', cookieOptions)
    return reply.redirect('/admin/login', 303)
  })
  server.post('/admin/manage/:key', async (req, reply) => {
    const sid = req.cookies.sid || ''
    checkForm(req, digest('csrf:' + sid))
    const { id, action, version, appId, revision } = req.body
    const key = req.params.key
    await transaction(pool, async (db) => {
      const session = await one(db, sessionSql + ' FOR UPDATE', [digest(sid)])
      if (
        !session ||
        session.appId !== appId ||
        session.version !== Number(version) ||
        session.revision !== Number(revision)
      ) {
        fail(409, 'REVISION_CONFLICT', '登录或配置已变更，请刷新页面')
      }
      let result
      if (key === 'bottles' && ['published', 'rejected'].includes(action)) {
        result = await rows(
          db,
          "UPDATE doemet_bottles SET status=?,reviewed_at=NOW(3) WHERE app_id=? AND id=? AND status='pending'",
          [action, appId, id]
        )
      } else if (key === 'reports' && ['stop', 'hide'].includes(action)) {
        const ticket = await one(
          db,
          "SELECT targetType,targetId FROM Ticket WHERE appId=? AND id=? AND status='pending' FOR UPDATE",
          [appId, id]
        )
        if (action === 'stop' && ticket?.targetType === 'live')
          await db.execute(
            'UPDATE doemet_live SET ended_at=NOW(3) WHERE app_id=? AND id=? AND ended_at IS NULL',
            [appId, ticket.targetId]
          )
        else if (action === 'hide' && ticket?.targetType === 'plaza')
          await db.execute('UPDATE doemet_plaza SET hidden_at=NOW(3) WHERE app_id=? AND id=?', [
            appId,
            ticket.targetId
          ])
        else fail(422, 'INVALID_ACTION', '举报类型不匹配')
        result = await rows(
          db,
          "UPDATE Ticket SET status='reviewing',updatedAt=NOW(3) WHERE appId=? AND id=?",
          [appId, id]
        )
      } else if (key === 'reports' && action === 'reviewing') {
        result = await rows(
          db,
          "UPDATE Ticket SET status='reviewing',updatedAt=NOW(3) WHERE appId=? AND id=? AND status='pending'",
          [appId, id]
        )
      } else if (key === 'settings' && ['on', 'off'].includes(action)) {
        result = await rows(
          db,
          "UPDATE AppFeature f SET f.config=JSON_OBJECT('value',?) WHERE f.appId=? AND f.key='feeds' AND f.enabled=1",
          [action, appId]
        )
        await db.execute('UPDATE App SET revision=revision+1 WHERE id=?', [appId])
        const app = await one(db, 'SELECT name,locale,navigation,revision FROM App WHERE id=?', [appId])
        const features = await rows(db, 'SELECT f.key,f.enabled,f.config FROM AppFeature f WHERE f.appId=?', [
          appId
        ])
        await db.execute('INSERT INTO AppConfigRevision(appId,revision,snapshot,adminId) VALUES (?,?,?,?)', [
          appId,
          app.revision,
          JSON.stringify({ ...app, features }),
          session.adminId
        ])
      } else fail(422, 'INVALID_ACTION', '不支持该操作')
      if (result.affectedRows !== 1) fail(409, 'ALREADY_HANDLED', '数据已变更，请刷新页面')
      await db.execute('INSERT INTO AuditLog(id,adminId,appId,action,requestId,detail) VALUES (?,?,?,?,?,?)', [
        uid(),
        session.adminId,
        appId,
        key + '.' + action,
        req.id,
        JSON.stringify({ id: key === 'settings' ? 'feeds' : id })
      ])
    })
    return reply.redirect('/admin/dashboard#' + key, 303)
  })
}
