import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Fastify from 'fastify'
import cookie from '@fastify/cookie'
import multipart from '@fastify/multipart'
import rateLimit from '@fastify/rate-limit'
import { checkSchema, config, connect, fail, one, uid } from './core.mjs'
import { identify, identityRoutes } from './identity.mjs'
import { iosClientRoutes } from './ios-client.mjs'
import { socialRoutes, groupRoutes } from './social.mjs'
import { draftRoutes } from './drafts.mjs'
import { letterRoutes, deliver } from './letters.mjs'
import { resourceRoutes, replyRoutes } from './resources.mjs'
import { realtimeRoutes } from './realtime.mjs'
import { communityRoutes } from './community.mjs'
import { adminRoutes } from './admin.mjs'
import { production } from './production.mjs'
import { appleAuthorization } from './apple.mjs'

export async function buildServer(test = false, isolatedPool = null, testApple = null) {
  if (production && (test || isolatedPool || testApple)) throw new Error('生产环境禁止传入测试连接')
  const apple = isolatedPool && testApple ? testApple : appleAuthorization()
  const environment = production ? 'production' : test ? 'test' : 'dev'
  const pool = isolatedPool || connect(test)
  const database = isolatedPool ? (await one(pool, 'SELECT DATABASE() AS name')).name : config(test).database
  const server = Fastify({
    genReqId: uid,
    bodyLimit: 98304,
    requestTimeout: 30000,
    logger: false,
    trustProxy: production ? '127.0.0.1' : false
  })
  let timer
  server.addHook('onClose', async () => {
    clearInterval(timer)
    await pool.end()
  })
  await server.register(cookie)
  // 独立验收库会在一分钟内覆盖多账号和多尺寸媒体，正式环境禁止传入该连接。
  await server.register(rateLimit, { max: test || isolatedPool ? 1000 : 300, timeWindow: 60000 })
  await server.register(multipart, { limits: { files: 1, fileSize: 5 * 1024 * 1024, parts: 5 } })
  server.decorateRequest('ctx', null)
  server.addContentTypeParser(
    'application/x-www-form-urlencoded',
    { parseAs: 'string' },
    (_req, data, done) => {
      done(null, Object.fromEntries(new URLSearchParams(data)))
    }
  )
  server.addHook('onRequest', async (req, reply) => {
    reply
      .header('x-request-id', req.id)
      .header('x-content-type-options', 'nosniff')
      .header('cache-control', 'no-store')
    reply.header('referrer-policy', 'no-referrer')
    reply.header(
      'content-security-policy',
      "default-src 'none'; img-src 'self'; style-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
    )
  })
  server.setErrorHandler((err, req, reply) => {
    let status = err.statusCode || 500
    let code = err.reason
    let message = err.reason ? err.message : '请求无法处理'
    if (err.code === 'ER_DUP_ENTRY') {
      status = 409
      code = 'CONFLICT'
      message = '该记录已存在'
    } else if (status === 429 && !err.reason) {
      code = 'RATE_LIMITED'
      message = '操作太频繁，请稍后重试'
    } else if (status >= 500 && !err.reason) {
      // 错误堆栈首行可能含 SQL 和凭据，只记录错误编号及源码位置。
      const location = err.stack?.split('\n').find((s) => s.includes('/src/'))
      console.error(new Date().toISOString(), req.id, err.code || err.name, location || '')
      message = '服务暂时不可用'
    }
    reply.code(status).send({
      error: { code: code || (status >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST'), message },
      meta: { requestId: req.id }
    })
  })
  server.setNotFoundHandler((req, reply) =>
    reply.code(404).send({ error: { code: 'NOT_FOUND', message: '接口不存在' }, meta: { requestId: req.id } })
  )
  server.get('/health/live', async () => ({
    status: 'ok',
    service: 'doemet',
    environment
  }))
  async function checkReady() {
    await checkSchema(pool, database)
    if (test) return
    await pool.query('SELECT moment_ids,current_index,resets_at FROM doemet_daily_moments LIMIT 0')
    await pool.query('SELECT room_id,visit_key FROM doemet_live_views LIMIT 0')
    await pool.query('SELECT offline_until FROM doemet_live_chat LIMIT 0')
    await pool.query(
      'SELECT l.id,p.user_id,b.id,d.draft_id FROM doemet_drafts d,doemet_letters l,doemet_papers p,doemet_bottles b,doemet_replies r,doemet_actions a,doemet_live v,doemet_live_chat c,doemet_live_members m,doemet_plaza z LIMIT 0'
    )
    if (!(await one(pool, "SELECT id FROM App WHERE publicId='83293368' AND active=1")))
      throw new Error('缺少 Doemet 应用')
  }

  // 生产库检查通过后再调度投递，启动过程不执行迁移和初始化。
  if (production) {
    try {
      await checkReady()
    } catch (error) {
      await pool.end()
      throw error
    }
  }
  server.get('/health/ready', async () => {
    try {
      await checkReady()
      const result = { status: 'ready', service: 'doemet', environment }
      if (!production) result.database = database
      return result
    } catch {
      fail(503, 'DATABASE_NOT_READY', '请核对数据库和迁移状态')
    }
  })

  const validateClient = iosClientRoutes(server, pool)
  function api(method, path, feature, handler) {
    const applePayment = path === '/wallet/apple/purchases'
    const authLimit =
      (path.startsWith('/auth/') || path === '/users/me/delete' || applePayment) && !test
        ? { rateLimit: { max: 20, timeWindow: 60000 } }
        : {}
    server.route({
      method,
      url: '/api/v2' + path,
      bodyLimit: applePayment ? 1048576 : 98304,
      config: authLimit,
      preHandler: async (req) => {
        await identify(pool, req, validateClient)
        if (feature !== 'public' && !req.ctx.me) fail(401, 'UNAUTHORIZED', '请先登录')
        if (feature && feature !== 'public' && !Object.hasOwn(req.ctx.rules, feature))
          fail(403, 'FEATURE_DISABLED', '功能未开放')
        req.body ??= {}
        if (typeof req.body !== 'object' || Array.isArray(req.body)) fail(422, 'INVALID_BODY', '请求格式错误')
      },
      handler: async (req, reply) => {
        const data = await handler(req, reply)
        if (reply.sent) return reply
        if (Buffer.isBuffer(data)) return data
        return { data, meta: { requestId: req.id } }
      }
    })
  }
  identityRoutes(api, pool, apple)
  socialRoutes(api, pool)
  groupRoutes(api, pool)
  letterRoutes(api, pool)
  if (!test) draftRoutes(api, pool)
  resourceRoutes(api, pool)
  realtimeRoutes(server, api, pool)
  if (!test) {
    communityRoutes(api, pool, server, apple)
    replyRoutes(api, pool)
    adminRoutes(server, pool)
    let delivering = false
    async function tick() {
      if (delivering) return
      delivering = true
      try {
        await deliver(pool)
      } catch (error) {
        console.error('到期投递失败', error.code)
      } finally {
        delivering = false
      }
    }
    timer = setInterval(tick, 3000)
    timer.unref()
    await tick()
  }
  return server
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const server = await buildServer()
  try {
    const address = await server.listen({ host: '127.0.0.1', port: production?.port ?? 3200 })
    console.log(new Date().toISOString(), 'Doemet 已启动', address)
    for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => server.close())
  } catch (err) {
    console.error('启动失败', err.code || err.name)
    await server.close()
    process.exitCode = 1
  }
}
