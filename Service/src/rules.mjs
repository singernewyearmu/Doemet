import { fail, one, rows } from './core.mjs'

// 专属展示瓶不进入公开审核队列。列表、详情、媒体和举报都按当前用户的授权记录判断。
export const visibleBottle = `(b.status='published' OR (b.status='preview' AND EXISTS (
  SELECT 1 FROM doemet_actions grant_row
  WHERE grant_row.app_id=b.app_id AND grant_row.user_id=? AND grant_row.action_type='bottlePreview'
    AND grant_row.ref_id=b.id AND grant_row.target_id=b.id
)))`

export const cities = {
  riyadh: [24.714, 46.675],
  dubai: [25.205, 55.271],
  jeddah: [21.486, 39.193],
  cairo: [30.044, 31.236],
  london: [51.507, -0.128],
  shanghai: [31.23, 121.474],
  tokyo: [35.68, 139.69],
  paris: [48.857, 2.352],
  new_york: [40.713, -74.006],
  sydney: [-33.87, 151.21]
}
const segments = new Intl.Segmenter('und', { granularity: 'grapheme' })
export function messageText(value, max, withPhoto = false) {
  if (typeof value !== 'string' || !max || value.length > 32000) fail(422, 'VALIDATION_ERROR', '内容不合规')
  const text = value.trim()
  if (
    (!text && !withPhoto) ||
    Array.from(segments.segment(text)).length > max ||
    Buffer.byteLength(text) > 65535
  )
    fail(422, 'VALIDATION_ERROR', '请检查内容长度')
  return text
}
export function adultAge(birthday) {
  if (typeof birthday !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(birthday))
    fail(422, 'INVALID_BIRTHDAY', '生日格式无效')
  const birth = new Date(birthday)
  if (!Number.isFinite(+birth) || birth.toISOString().slice(0, 10) !== birthday)
    fail(422, 'INVALID_BIRTHDAY', '请选择有效日期')
  const today = new Date().toISOString().slice(0, 10)
  const age = Number(today.slice(0, 4)) - birth.getUTCFullYear() - Number(today.slice(5) < birthday.slice(5))
  if (age < 18 || age > 120) fail(422, 'AGE_REQUIRED', '仅面向成年人')
  return age
}

export async function expireRequests(db, app) {
  await db.execute(
    "UPDATE connection_requests SET pending_key=NULL,status='expired',updated_at=NOW(3) WHERE app_id=? AND status='pending' AND created_at<=NOW(3)-INTERVAL 7 DAY",
    [app]
  )
}
// 资料页和提交接口共用同一对用户的状态。读取时直接按有效期判断，不依赖申请列表刷新。
export async function requestState(db, app, me, peer) {
  const last = await one(
    db,
    `SELECT id,sender_id AS senderId,recipient_id AS recipientId,message,created_at AS createdAt,
      IF(status='pending' AND created_at<=NOW(3)-INTERVAL 7 DAY,'expired',status) AS status,
      TIMESTAMPDIFF(MICROSECOND,NOW(3),updated_at+INTERVAL 24 HOUR) DIV 1000 AS retryMs
     FROM connection_requests WHERE app_id=? AND ((sender_id=? AND recipient_id=?) OR (sender_id=? AND recipient_id=?))
     ORDER BY (pending_key IS NOT NULL AND created_at>NOW(3)-INTERVAL 7 DAY) DESC,
       updated_at DESC,created_at DESC,id DESC LIMIT 1`,
    [app, me, peer, peer, me]
  )
  const retryMs = last?.retryMs
  if (last) delete last.retryMs
  if (last?.status === 'pending') return { request: last }
  if (last?.senderId === me && last.status === 'declined') return { closed: true }
  if (last?.senderId === me && last.status === 'cancelled' && retryMs > 0) return { retryMs }
  const removal = await one(
    db,
    `SELECT TIMESTAMPDIFF(MICROSECOND,NOW(3),created_at+INTERVAL 24 HOUR) DIV 1000 AS retryMs
     FROM doemet_actions WHERE app_id=? AND user_id=? AND action_type='remove' AND ref_id=? AND created_at>NOW(3)-INTERVAL 24 HOUR`,
    [app, me, peer]
  )
  if (removal) return { retryMs: removal.retryMs }
  if (last?.senderId === me && last.status === 'expired') return { expired: last }
  return {}
}
export async function validateRequest(db, app, me, peer) {
  const state = await requestState(db, app, me, peer)
  if (state.closed) fail(403, 'REQUEST_DENIED', '暂不可申请')
  if (state.retryMs > 0) fail(409, 'REQUEST_COOLDOWN', '需等待一天')
  const daily = await one(
    db,
    'SELECT COUNT(*) AS count FROM connection_requests WHERE app_id=? AND sender_id=? AND created_at>=UTC_DATE()',
    [app, me]
  )
  if (daily.count >= 10) fail(429, 'REQUEST_LIMIT', '次日 UTC 零点可再次申请')
}

export async function contacts(db, app, me) {
  return rows(
    db,
    `SELECT u.id,u.displayName,u.bio,u.avatarId FROM User u
 WHERE u.appId=? AND u.id<>? AND u.status='active' AND u.deleted_at IS NULL AND (
  EXISTS (SELECT 1 FROM user_follows a JOIN user_follows b ON b.app_id=a.app_id AND b.following_id=a.follower_id AND b.follower_id=a.following_id WHERE a.app_id=u.appId AND a.follower_id=? AND a.following_id=u.id)
  OR EXISTS (SELECT 1 FROM conversations c WHERE c.app_id=u.appId AND c.deleted_at IS NULL AND c.external_id=CONCAT('direct:',LEAST(?,u.id),':',GREATEST(?,u.id)) AND JSON_EXTRACT(c.attributes,'$.replyConnected')=true))
 AND NOT EXISTS (SELECT 1 FROM user_blocks k WHERE k.app_id=u.appId AND ((k.blocker_id=? AND k.blocked_id=u.id) OR (k.blocker_id=u.id AND k.blocked_id=?)))
 ORDER BY u.displayName,u.id`,
    [app, me, me, me, me, me, me]
  )
}
