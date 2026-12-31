import { createPublicKey, verify } from 'node:crypto'
import { digest, fail, field, one, token } from './core.mjs'

const publicId = '83293368'
const lifetime = 1800

// 两张表分别按发放时间排序。只清理已过期的前缀，限制单进程内存占用。
function reserveSpace(entries, limit) {
  const now = Date.now()
  for (const [key, entry] of entries) {
    if (entry.until > now) break
    entries.delete(key)
  }
  if (entries.size >= limit) fail(429, 'RATE_LIMITED', '请稍后再试')
}

// 仅验证安装端持有对应私钥。签发结果不代表 Apple 设备证明，也不授予任何账号权限。
export function iosClientRoutes(server, pool) {
  const challenges = new Map()
  const sessions = new Map()
  const options = {
    bodyLimit: 1024,
    config: { rateLimit: { max: 20, timeWindow: 60000 } },
    preHandler: async (req) => {
      const headers = req.headers
      if (headers['x-app-id'] !== publicId || headers['x-app-key'] !== undefined ||
          headers['x-doemet-client-token'] !== undefined || headers.authorization !== undefined)
        fail(403, 'INVALID_APP', '不支持的客户端请求')
      const type = headers['content-type']?.split(';')[0].trim().toLowerCase()
      if (type !== 'application/json' || !req.body || typeof req.body !== 'object' || Array.isArray(req.body))
        fail(422, 'INVALID_BODY', '请提交 JSON 对象')
      const app = await one(pool, 'SELECT id FROM App WHERE publicId=? AND active=1', [publicId])
      if (!app) fail(403, 'INVALID_APP', '应用不可用')
      req.ctx = { app: app.id }
    }
  }

  server.post('/api/v2/auth/ios/challenge', options, async (req) => {
    const encoded = field(req.body.publicKey, 160)
    let key
    try {
      key = createPublicKey({ key: Buffer.from(encoded, 'base64'), format: 'der', type: 'spki' })
    } catch {
      fail(422, 'INVALID_PUBLIC_KEY', '安装公钥格式不正确')
    }
    if (key.asymmetricKeyType !== 'ec' || key.asymmetricKeyDetails?.namedCurve !== 'prime256v1' ||
        key.export({ format: 'der', type: 'spki' }).toString('base64') !== encoded)
      fail(422, 'INVALID_PUBLIC_KEY', '需要 P-256 安装公钥')
    reserveSpace(challenges, 5000)
    const challenge = token()
    challenges.set(challenge, { app: req.ctx.app, key, until: Date.now() + 90000 })
    return { data: { challenge }, meta: { requestId: req.id } }
  })

  server.post('/api/v2/auth/ios/session', options, async (req) => {
    const challenge = field(req.body.challenge, 64)
    const entry = challenges.get(challenge)
    // 同步取出并消费，一次挑战只能尝试一次签名。
    challenges.delete(challenge)
    if (!entry || entry.app !== req.ctx.app || entry.until <= Date.now())
      fail(403, 'CLIENT_CHALLENGE_EXPIRED', '请重新发起客户端验证')
    const signature = field(req.body.signature, 128)
    const message = Buffer.from('doemet.ios.v1:' + publicId + ':' + challenge)
    const bytes = Buffer.from(signature, 'base64')
    if (bytes.toString('base64') !== signature || !verify('sha256', message, entry.key, bytes))
      fail(403, 'INVALID_CLIENT_SIGNATURE', '安装签名无效')
    reserveSpace(sessions, 50000)
    const clientToken = token()
    sessions.set(digest(clientToken), { app: entry.app, until: Date.now() + lifetime * 1000 })
    return { data: { clientToken, expiresIn: lifetime }, meta: { requestId: req.id } }
  })

  return function validateClient(appId, value) {
    if (appId !== publicId) fail(403, 'INVALID_APP', '应用不匹配')
    const entry = sessions.get(digest(value))
    if (!entry || entry.until <= Date.now()) fail(403, 'CLIENT_SESSION_EXPIRED', '请更新客户端凭据')
    return entry.app
  }
}
