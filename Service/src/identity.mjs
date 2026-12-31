import { production } from './production.mjs'
import { interests } from './catalog.mjs'
import { adultAge, cities } from './rules.mjs'
import {
  digest,
  fail,
  field,
  hashPassword,
  lockUsers,
  one,
  rows,
  token,
  transaction,
  uid,
  verifyPassword
} from './core.mjs'

export async function identify(pool, req, validateClient) {
  const publicId = req.headers['x-app-id']
  const key = req.headers['x-app-key']
  const clientToken = req.headers['x-doemet-client-token']
  if (key !== undefined && clientToken !== undefined) fail(403, 'INVALID_APP', '不能混用应用凭据')
  if (!publicId || (!key && !clientToken)) fail(401, 'APP_CREDENTIALS_REQUIRED', '缺少应用凭据')
  // 新版 iOS 使用短期客户端凭据。旧版和 H5 代理仍然必须通过原有密钥检查。
  let credential = `EXISTS (SELECT 1 FROM AppKey k WHERE k.appId=a.id AND k.keyHash=?
    AND k.revokedAt IS NULL AND (k.expiresAt IS NULL OR k.expiresAt>NOW(3)))`
  let value
  if (clientToken) {
    credential = 'a.id=?'
    value = validateClient(publicId, clientToken)
  } else {
    value = digest(key)
  }
  const items = await rows(
    pool,
    `SELECT a.id,a.publicId,a.name,a.locale,a.navigation,a.revision,f.key AS feature,f.config
    FROM App a LEFT JOIN AppFeature f ON a.id=f.appId AND f.enabled=1
    WHERE a.publicId=? AND a.active=1 AND ${credential}`,
    [publicId, value]
  )
  if (!items.length || items[0].publicId !== publicId) fail(403, 'INVALID_APP', '应用凭据无效')
  const { id, name, locale, navigation, revision } = items[0]
  const rules = Object.fromEntries(
    items.filter((item) => item.feature).map((item) => [item.feature, item.config.value])
  )
  // 查询已过滤停用的功能。钱包还必须显式为 on，非空字符串 off 不能授权扣款。
  if (rules.wallet !== 'on') delete rules.wallet
  req.ctx = { app: id, publicId, name, locale, navigation, revision, rules, me: null }
  if (req.routeOptions.url.endsWith('/auth/refresh')) return
  const authorization = req.headers.authorization
  if (!authorization) return
  if (!authorization.startsWith('Bearer ')) fail(401, 'UNAUTHORIZED', '会话无效')
  const session = await one(
    pool,
    `SELECT s.userId,s.id,s.revokedAt,s.accessUntil>NOW(3) AS validAccess
    FROM UserSession s JOIN User u ON u.appId=s.appId AND u.id=s.userId
    WHERE s.appId=? AND s.accessHash=? AND s.expiresAt>NOW(3)
    AND u.status='active' AND u.deleted_at IS NULL`,
    [id, digest(authorization.slice(7))]
  )
  if (session?.revokedAt && publicId === '83293368') {
    const replacement = await one(pool, `SELECT id FROM UserSession
      WHERE appId=? AND userId=? AND revokedAt IS NULL AND expiresAt>NOW(3) LIMIT 1`, [id, session.userId])
    if (replacement) fail(401, 'SESSION_REPLACED', '账号已在其他设备登录')
  }
  if (!session?.validAccess || session.revokedAt) fail(401, 'UNAUTHORIZED', '请重新登录')
  req.ctx.me = session.userId
  req.ctx.session = session.id
}

async function profile(db, app, id, forUpdate = false) {
  const user = await one(
    db,
    `SELECT u.id,DATE_FORMAT(u.birthDate,'%Y-%m-%d') AS birthday,u.displayName,u.bio,u.avatarId,u.avatar_url AS avatarUrl,u.gender,u.locale,u.attributes,u.createdAt,
    p.completedAt AS onboardingCompletedAt,
    EXISTS(SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id AND i.provider IN ('email','apple')) AS canRequestDeletion,
    EXISTS(SELECT 1 FROM Identity i WHERE i.appId=u.appId AND i.userId=u.id AND i.provider='apple') AS appleAccount
    FROM User u LEFT JOIN SignupProfile p ON p.appId=u.appId AND p.userId=u.id
    WHERE u.appId=? AND u.id=? AND u.status='active' AND u.deleted_at IS NULL`,
    [app, id]
  )
  if (!user) fail(401, 'UNAUTHORIZED', '账号不可用')
  // 资料修改时保留内部权限字段，接口只返回客户端需要的操作权限。
  if (!forUpdate) {
    user.appleAccount = Boolean(user.appleAccount)
    user.canRequestDeletion = Boolean(user.canRequestDeletion)
    delete user.attributes.fixture
    delete user.attributes.handoff
  }
  return user
}

async function loginSession(db, ctx, id, deviceId, provider = 'email') {
  const { app } = ctx
  // 登录事务已锁住用户行。撤销旧会话和签发新会话一起提交，续期不会经过这里。
  if (ctx.publicId === '83293368') {
    await db.execute(
      'UPDATE UserSession SET revokedAt=NOW(3) WHERE appId=? AND userId=? AND revokedAt IS NULL AND expiresAt>NOW(3)',
      [app, id]
    )
  }
  const accessToken = token()
  const refreshToken = token()
  await db.execute(
    `INSERT INTO UserSession(id,appId,userId,accessHash,refreshHash,accessUntil,expiresAt,deviceId)
    VALUES (?,?,?,?,?,NOW(3)+INTERVAL 1800 SECOND,NOW(3)+INTERVAL 30 DAY,?)`,
    [uid(), app, id, digest(accessToken), digest(refreshToken), deviceId]
  )
  await db.execute('INSERT INTO LoginLog(id,appId,userId,provider) VALUES (?,?,?,?)', [uid(), app, id, provider])
  return { accessToken, refreshToken, expiresIn: 1800, user: await profile(db, app, id) }
}

export function identityRoutes(api, pool, apple) {
  api('GET', '/bootstrap', 'public', async ({ ctx }) => {
    const { publicId, name, locale, navigation, revision, rules } = ctx
    return {
      publicId,
      name,
      locale,
      navigation,
      revision,
      rules,
      features: Object.keys(rules),
      serverTime: new Date(),
      environment: production ? 'production' : 'local'
    }
  })
  api('GET', '/features/:key', 'public', async ({ ctx, params }) => {
    if (!Object.hasOwn(ctx.rules, params.key)) fail(404, 'NOT_FOUND', '功能未开放')
    return { key: params.key, enabled: true, value: ctx.rules[params.key] }
  })
  for (const intent of ['register', 'login']) {
    api('POST', '/auth/' + intent, 'public', async ({ ctx, body }, reply) => {
      const email = field(body.email, 190).toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(422, 'INVALID_EMAIL', '邮箱格式不正确')
      const password = body.password
      if (typeof password !== 'string' || password.length > 128) fail(422, 'INVALID_PASSWORD', '请检查密码')
      const device = field(body.deviceId, 128, false) || null
      const app = ctx.app
      if (intent === 'register') {
        if (password.trim().length < 8) fail(422, 'INVALID_PASSWORD', '密码至少需要八位')
        const doemet = ctx.publicId === '83293368'
        if (doemet && body.adultConfirmed !== true) fail(422, 'AGE_REQUIRED', '请确认已满18岁')
        const name = field(body.displayName ?? 'New user', doemet ? 50 : 80)
        const hash = await hashPassword(password)
        return transaction(pool, async (db) => {
          const signup = await one(db, 'SELECT registration,email FROM SignupConfig WHERE appId=? FOR SHARE', [
            app
          ])
          if (signup && (!signup.registration || !signup.email))
            fail(403, 'REGISTRATION_DISABLED', '当前不能注册')
          const id = uid()
          await db.execute(
            'INSERT INTO User (id,appId,displayName,attributes,updatedAt) VALUES (?,?,?,JSON_OBJECT(),NOW(3))',
            [id, app, name]
          )
          if (doemet)
            await db.execute(
              "UPDATE User SET attributes=JSON_OBJECT('adultConfirmed',true) WHERE id=? AND appId=?",
              [id, app]
            )
          await db.execute("INSERT INTO Identity VALUES (?,?,'email',?,?)", [app, id, email, hash])
          reply.code(201)
          return loginSession(db, ctx, id, device)
        })
      }
      const sql = "SELECT userId,passwordHash FROM Identity WHERE appId=? AND provider='email' AND subject=?"
      const account = await one(pool, sql, [app, email])
      if (!(await verifyPassword(password, account?.passwordHash)))
        fail(401, 'INVALID_CREDENTIALS', '邮箱或密码错误')
      return transaction(pool, async (db) => {
        await lockUsers(db, app, [account.userId])
        const current = await one(db, sql, [app, email])
        if (current?.userId !== account.userId || current.passwordHash !== account.passwordHash)
          fail(401, 'UNAUTHORIZED', '身份已变更')
        return loginSession(db, ctx, account.userId, device)
      })
    })
  }

  api('POST', '/auth/apple/challenge', 'public', async ({ ctx, body }) => {
    if (body.purpose === 'delete' && ctx.me) return { nonce: apple.issue(ctx, 'delete:' + ctx.me) }
    if (body.purpose !== 'login') fail(422, 'VALIDATION_ERROR', '不支持的授权用途')
    return { nonce: apple.issue(ctx, 'login') }
  })
  api('POST', '/auth/apple/login', 'public', async ({ ctx, body }) => {
    const subject = await apple.verify(ctx, body, 'login')
    // 只按 Apple 稳定标识查询，绝不按邮箱自动合并账号或静默注册。
    return transaction(pool, async (db) => {
      const existing = await one(db,
        "SELECT userId FROM Identity WHERE appId=? AND provider='apple' AND BINARY subject=?",
        [ctx.app, subject])
      if (!existing) return { registrationTicket: apple.issue(ctx, 'register', subject) }
      await lockUsers(db, ctx.app, [existing.userId])
      return loginSession(db, ctx, existing.userId, null, 'apple')
    })
  })
  api('POST', '/auth/apple/register', 'public', async ({ ctx, body }, reply) => {
    if (body.adultConfirmed !== true) fail(422, 'AGE_REQUIRED', '请确认已满18岁')
    const subject = apple.consume(ctx, field(body.registrationTicket, 128), 'register')
    return transaction(pool, async (db) => {
      const settings = await one(db, 'SELECT registration FROM SignupConfig WHERE appId=? FOR SHARE', [ctx.app])
      if (settings && !settings.registration) fail(403, 'REGISTRATION_DISABLED', '当前不能注册')
      const id = uid()
      await db.execute(
        "INSERT INTO User(id,appId,displayName,attributes,updatedAt) VALUES(?,?,'New user',JSON_OBJECT('adultConfirmed',true),NOW(3))",
        [id, ctx.app])
      await db.execute("INSERT INTO Identity(appId,userId,provider,subject,passwordHash) VALUES(?,?,'apple',?,NULL)",
        [ctx.app, id, subject])
      reply.code(201)
      return loginSession(db, ctx, id, null, 'apple')
    })
  })
  api('POST', '/auth/refresh', 'public', async ({ ctx, body }) => {
    const accessToken = token()
    const refreshToken = token()
    const result = await rows(
      pool,
      `UPDATE UserSession s JOIN User u ON s.userId=u.id AND s.appId=u.appId
      SET s.accessHash=?,s.refreshHash=?,s.accessUntil=NOW(3)+INTERVAL 1800 SECOND WHERE s.appId=? AND s.refreshHash=?
      AND s.expiresAt>NOW(3) AND s.revokedAt IS NULL AND u.status='active' AND u.deleted_at IS NULL`,
      [digest(accessToken), digest(refreshToken), ctx.app, digest(field(body.refreshToken, 128))]
    )
    if (result.affectedRows !== 1) fail(401, 'INVALID_REFRESH_TOKEN', '请重新登录')
    return { accessToken, refreshToken, expiresIn: 1800 }
  })
  api('POST', '/auth/logout', null, async ({ ctx }) => {
    await pool.execute('UPDATE UserSession SET revokedAt=NOW(3) WHERE appId=? AND id=?', [ctx.app, ctx.session])
    return { loggedOut: true }
  })
  api('GET', '/session', null, () => ({ active: true }))
  api('GET', '/users/me', null, ({ ctx }) => profile(pool, ctx.app, ctx.me))
  api('GET', '/onboarding/config', 'public', async ({ ctx }) => {
    const settings = (await one(
      pool,
      'SELECT revision,registration,email,steps,tags,minInterests FROM SignupConfig WHERE appId=?',
      [ctx.app]
    )) || { revision: 0, registration: true, email: true, steps: [], tags: [], minInterests: 0 }
    if (ctx.publicId !== '83293368') return settings
    return {
      ...settings,
      interests,
      steps: ['basics', 'study', 'interests'],
      minInterests: 0,
      minDiscoveryInterests: 0,
      adultConfirmationRequired: true
    }
  })
  api('GET', '/onboarding/me', null, async ({ ctx }) => {
    return (
      (await one(pool, 'SELECT revision,draft,completedAt FROM SignupProfile WHERE appId=? AND userId=?', [
        ctx.app,
        ctx.me
      ])) || { revision: 0, draft: {}, completedAt: null }
    )
  })

  for (const mode of ['draft', 'complete', 'edit']) {
    const edit = mode === 'edit'
    api(edit ? 'PATCH' : 'POST', edit ? '/users/me' : '/onboarding/' + mode, null, ({ ctx, body }) =>
      transaction(pool, async (db) => {
        const { app, me } = ctx
        await lockUsers(db, app, [me])
        const user = await profile(db, app, me, true)
        const old = await one(
          db,
          'SELECT revision,draft,completedAt FROM SignupProfile WHERE appId=? AND userId=?',
          [app, me]
        )
        if (!edit && old?.completedAt && mode === 'complete') return old
        if (!edit && (old?.completedAt || body.revision !== (old?.revision ?? 0)))
          fail(409, 'REVISION_CONFLICT', '资料已变更')
        const values = edit ? {} : { ...old?.draft }
        const doemet = ctx.publicId === '83293368'
        if (doemet) {
          if (mode === 'draft' && [0, 1, 2].includes(body.setupStep)) values.setupStep = body.setupStep
          else delete values.setupStep
          if (body.birthday) {
            adultAge(body.birthday)
            if (user.birthday && body.birthday !== user.birthday)
              fail(409, 'BIRTHDAY_LOCKED', '生日更正请联系支持')
            await db.execute(
              "UPDATE User SET birthDate=?, attributes=JSON_SET(attributes,'$.adultConfirmed',true) WHERE appId=? AND id=?",
              [body.birthday, app, me]
            )
            values.adultConfirmed = true
          }
          for (const name of ['showAge', 'showSchool']) {
            if (Object.hasOwn(body, name)) values[name] = body[name] === true
          }
          if (body.cityId && !Object.hasOwn(cities, body.cityId)) fail(422, 'CITY_REQUIRED', '城市无效')
          if (body.locale && !['en', 'ar'].includes(body.locale)) fail(422, 'VALIDATION_ERROR', '语言无效')
        }
        for (const [key, max] of Object.entries({
          displayName: doemet ? 50 : 80,
          bio: doemet ? 320 : 500,
          gender: 32,
          locale: 24,
          timeZone: 64,
          cityId: 64,
          belief: 500,
          askMe: 500,
          school: doemet ? 80 : 120,
          study: 80,
          languages: 100,
          genderText: 50,
          occupation: doemet ? 80 : 100
        })) {
          if (Object.hasOwn(body, key)) values[key] = field(body[key], max, key === 'displayName')
        }
        if (values.timeZone) {
          try {
            new Intl.DateTimeFormat('en', { timeZone: values.timeZone })
          } catch {
            fail(422, 'INVALID_ZONE', '请选择有效时区')
          }
        }
        if (body.interestIds !== undefined) {
          if (!Array.isArray(body.interestIds) || body.interestIds.length > 50)
            fail(422, 'INVALID_INTERESTS', '兴趣格式有误')
          values.interestIds = [...new Set(body.interestIds.map((id) => field(id, 80)))]
        }
        if (body.avatarId !== undefined) {
          if (
            body.avatarId !== null &&
            !(await one(
              db,
              "SELECT id FROM Media WHERE appId=? AND id=? AND ownerId=? AND mime LIKE 'image/%' AND deletedAt IS NULL",
              [app, field(body.avatarId, 36), me]
            ))
          )
            fail(422, 'INVALID_MEDIA', '头像不可用')
          values.avatarId = body.avatarId
        }
        if (!edit) {
          const signup = await one(db, 'SELECT minInterests FROM SignupConfig WHERE appId=?', [app])
          if (!doemet && mode === 'complete' && (values.interestIds?.length ?? 0) < (signup?.minInterests ?? 0))
            fail(422, 'INTERESTS_REQUIRED', '请选择兴趣')
          const revision = (old?.revision ?? 0) + 1
          await db.execute(
            `INSERT INTO SignupProfile VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE revision=VALUES(revision),draft=VALUES(draft),completedAt=VALUES(completedAt)`,
            [app, me, revision, JSON.stringify(values), mode === 'complete' ? new Date() : null]
          )
          if (mode === 'draft') return { revision, draft: values }
        }
        const {
          displayName = user.displayName,
          bio = user.bio,
          gender = user.gender,
          locale = user.locale,
          avatarId = user.avatarId,
          ...extra
        } = values
        await db.execute(
          'UPDATE User SET displayName=?,bio=?,gender=?,locale=?,avatarId=?,attributes=?,updatedAt=NOW(3) WHERE appId=? AND id=?',
          [
            displayName,
            bio,
            gender,
            locale,
            avatarId,
            JSON.stringify({ ...user.attributes, ...extra }),
            app,
            me
          ]
        )
        return profile(db, app, me)
      })
    )
  }
}
