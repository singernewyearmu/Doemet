import { createRemoteJWKSet, jwtVerify } from 'jose'
import { fail, field, token } from './core.mjs'

const issuer = 'https://appleid.apple.com'
const publicKeys = createRemoteJWKSet(new URL(issuer + '/auth/keys'), { timeoutDuration: 5000 })

// 一次性凭证只在当前进程保存五分钟。服务重启后重新发起系统授权。
export function appleAuthorization(audience = process.env.DOEMET_APPLE_CLIENT_ID, keys = publicKeys) {
  const pending = new Map()

  function issue(ctx, purpose, subject = null) {
    if (ctx.publicId !== '83293368' || !audience)
      fail(503, 'APPLE_UNCONFIGURED', '尚未配置 Apple 登录')
    const now = Date.now()
    for (const [key, item] of pending) {
      if (item.until <= now) pending.delete(key)
    }
    if (pending.size >= 5000) fail(429, 'RATE_LIMITED', '请稍后再试')
    const value = token()
    pending.set(value, { app: ctx.app, purpose, subject, until: now + 300000 })
    return value
  }

  function consume(ctx, value, purpose) {
    const entry = pending.get(value)
    if (!entry || entry.app !== ctx.app || entry.purpose !== purpose || entry.until <= Date.now())
      fail(401, 'APPLE_EXPIRED', '请重新使用 Apple 授权')
    pending.delete(value)
    return entry.subject
  }

  async function verify(ctx, body, purpose) {
    const nonce = field(body.nonce, 128)
    const identityToken = field(body.identityToken, 16384)
    consume(ctx, nonce, purpose)
    let claims
    try {
      const result = await jwtVerify(identityToken, keys, {
        issuer, audience, algorithms: ['RS256'], requiredClaims: ['exp', 'iat', 'nonce', 'sub'],
        maxTokenAge: '5m', clockTolerance: 5
      })
      claims = result.payload
    } catch (error) {
      if (!error.code?.startsWith('ERR_') || error.code === 'ERR_JWKS_TIMEOUT')
        fail(503, 'APPLE_UNAVAILABLE', '暂时无法连接 Apple')
      fail(401, 'APPLE_INVALID', '无法验证 Apple 身份')
    }
    if (claims.nonce !== nonce || typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 190)
      fail(401, 'APPLE_INVALID', '无法验证 Apple 身份')
    return claims.sub
  }

  return { issue, consume, verify }
}

