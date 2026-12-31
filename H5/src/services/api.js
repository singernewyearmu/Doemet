import { invoke, native, nativeRequest } from './native.js'
import { shallowRef } from 'vue'

const environment = typeof __DOEMET_BACKEND__ === 'string' ? __DOEMET_BACKEND__ : 'local'
// 原生端一直使用正式服务，保留原有缓存。浏览器的本机数据不能自动上传到正式库。
export const storagePrefix = !native && environment === 'production' ? 'doemet.production.' : 'doemet.'
const sessionKey = storagePrefix + 'browser.session'
export const user = shallowRef(null)
export const sessionExpired = new EventTarget()
let session
let renewing

try {
  if (!native) session = JSON.parse(sessionStorage.getItem(sessionKey))
} catch {
  session = null
}

export function hasSession() {
  if (native) return Boolean(session?.userId)
  return Boolean(session?.accessToken && session?.refreshToken)
}

function save(tokens) {
  session = tokens
  if (native) return
  try {
    if (tokens) sessionStorage.setItem(sessionKey, JSON.stringify(tokens))
    else sessionStorage.removeItem(sessionKey)
  } catch {
    // 隐私浏览模式下保留当前页面的内存会话。
  }
}

export function clearSession() {
  save(null)
  renewing = null
  user.value = null
}

function expireSession(previous, error) {
  // 只处理发出请求时的会话，迟到的旧响应不能影响刚登录的账号。
  if (!previous || session !== previous || error.status !== 401) return
  clearSession()
  sessionExpired.dispatchEvent(new CustomEvent('expired', { detail: errorText(error) }))
}

const messages = {
  SESSION_REPLACED: 'Your account was signed in on another device. Please sign in again.',
  CLIENT_UNCONFIGURED: 'This installation needs a service configuration.',
  APPLE_UNCONFIGURED: 'Apple sign-in is unavailable here. You can sign in or create an account with email.',
  APPLE_UNAVAILABLE: 'Unable to reach Apple. Please try again.',
  APPLE_EXPIRED: 'Apple authorization expired. Please sign in again.',
  APPLE_INVALID: 'Apple could not verify this account. Please try again.',
  SENDER_ZONE_REQUIRED: 'Please select your time zone.',
  RECALL_EXPIRED: 'The recall period has ended.',
  ALREADY_DELIVERED: 'This letter has already arrived.',
  AGE_REQUIRED: 'Only adults aged 18 or over may join.',
  BIRTHDAY_LOCKED: 'Contact support to correct your birth date.',
  INVALID_BIRTHDAY: 'Check your birthday.',
  REQUEST_COOLDOWN: 'Please wait 24 hours before requesting again.',
  REQUEST_LIMIT: 'Daily limit reached. Try again after midnight UTC.',
  REVISION_CONFLICT: 'Your profile changed. Open it again.',
  QUOTE_CHANGED: 'Delivery details changed. Please review again.',
  PRICE_CHANGED: 'Price changed. Please review again.',
  WALLET_DISABLED: 'Wallet unavailable. Please try again later.',
  BOTTLE_PENDING: 'You already have a bottle in review. This draft hasn’t been sent.',
  ROOM_ENDED: 'This stream has ended.',
  LIVE_ACTIVE: 'You’re already live on another device.',
  STREAM_UNAVAILABLE: 'Couldn’t connect to the live video. Try again.',
  LIVE_COVER_UNAVAILABLE: 'Couldn’t confirm the cover upload. Tap Start live to retry.',
  INVALID_AUDIO: 'Unsupported recording. Try again.',
  INVALID_CONFIRMATION: 'Check your password and try again.',
  MEDIA_DENIED: 'Camera or microphone unavailable. Check permissions and try again.',
  INVALID_EMAIL: 'Enter a valid email address.',
  INVALID_PASSWORD: 'Use a password with at least 8 characters.',
  INVALID_CREDENTIALS: 'The email or password is incorrect. Please try again.',
  CONFLICT: 'This address is already registered. Try signing in.',
  RATE_LIMITED: 'Too many attempts. Please wait a minute and try again.',
  INVALID_IMAGE: 'Choose a JPEG, PNG or WebP image.',
  CONTACT_DENIED: 'You can only write to someone you’re connected with.',
  REQUEST_DENIED: 'You can’t send this request right now.',
  INCOMING_REQUEST_EXISTS: 'This person has already sent you a request.',
  ALREADY_CONNECTED: 'You’re already connected.',
  TIME_ZONE_REQUIRED: 'Your friend needs to choose a time zone first.',
  CITY_REQUIRED: 'You both need to choose a city first.',
  INSUFFICIENT_BALANCE: 'You don’t have enough diamonds.',
  NOT_FOUND: 'This item is no longer available.',
  VALIDATION_ERROR: 'Please check your details and try again.'
}

export function errorText(error) {
  if (error?.name === 'AbortError') return ''
  if (messages[error?.code]) return messages[error.code]
  if (error?.status === 401) return 'Your session has expired. Please sign in again.'
  if (error?.status === 413) return 'Please use a photo smaller than 5 MB.'
  if (error?.status === 403) return 'This action is unavailable right now.'
  return 'Couldn’t connect. Check your connection and try again.'
}

export function isConnectionFailure(error) {
  if (error.status) return [408, 500, 502, 503, 504].includes(error.status)
  return error.code === 'NETWORK' || error instanceof TypeError || error.message === 'Timeout'
}

async function request(path, options, accessToken) {
  const { body, signal, method, binary } = options
  const headers = { 'X-Doemet-Client': 'h5', 'X-Doemet-Environment': environment }
  if (accessToken) headers.Authorization = 'Bearer ' + accessToken
  let data = body
  if (data !== undefined && !(data instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    data = JSON.stringify(data)
  }

  const controller = new AbortController()
  const cancel = () => controller.abort()
  if (signal?.aborted) cancel()
  signal?.addEventListener('abort', cancel, { once: true })
  const timeoutMs = path.startsWith('media/upload?liveCoverId=') ? 30000 : 12000
  const timeout = setTimeout(() => controller.abort(new Error('Timeout')), timeoutMs)
  try {
    const response = await fetch('./api/v2/' + path, {
      headers,
      method: method || (body === undefined ? 'GET' : 'POST'),
      body: data,
      signal: controller.signal,
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-store'
    })
    if (response.ok && binary) return await response.blob()
    // 网关超时可能返回 HTML，仍需保留状态码以判断能否安全重试。
    const payload = await response.json().catch(error => {
      if (!response.ok) throw Object.assign(error, { status: response.status })
      throw error
    })
    if (!response.ok || !Object.hasOwn(payload, 'data')) {
      throw Object.assign(new Error('Request failed'), { code: payload.error?.code, status: response.status })
    }
    return payload.data
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener('abort', cancel)
  }
}

// 同一轮 401 只刷新一次。退出或切换账号后，不允许迟到的响应恢复旧会话。
async function refresh(previous) {
  try {
    const tokens = await request('auth/refresh', { body: { refreshToken: previous.refreshToken } })
    if (session === previous) {
      // 续期保留会话身份，让并发请求与重新登录的设备区分开。
      Object.assign(previous, tokens)
      save(previous)
    }
  } catch (error) {
    expireSession(previous, error)
    throw error
  } finally {
    if (session === previous) renewing = null
  }
}

export async function api(path, options = {}) {
  if (native) {
    const current = session
    try {
      return await nativeRequest(path, options)
    } catch (error) {
      if (!options.public) expireSession(current, error)
      throw error
    }
  }
  const previous = session
  if (options.public) return request(path, options)
  const access = previous?.accessToken
  try {
    return await request(path, options, access)
  } catch (error) {
    if (error.status !== 401 || !previous?.refreshToken || previous !== session) throw error
    if (error.code === 'SESSION_REPLACED') {
      expireSession(previous, error)
      throw error
    }
    if (options.signal?.aborted) throw error
    if (previous.accessToken === access) {
      renewing ??= refresh(previous)
      await renewing
    }
    if (session !== previous) throw error
    try {
      return await request(path, options, session.accessToken)
    } catch (retryError) {
      if (retryError.code === 'SESSION_REPLACED') expireSession(previous, retryError)
      throw retryError
    }
  }
}

export async function authenticate(intent, body, signal) {
  const result = await api('auth/' + intent, { public: true, body, signal })
  if (signal.aborted) return
  acceptAccount(result)
}

export async function appleAccount(purpose, signal, adultConfirmed = false) {
  const response = await invoke('apple.signIn', { purpose, adultConfirmed }, signal)
  if (response.status >= 400) throw { code: response.code, status: response.status }
  const result = response.data
  if (purpose === 'delete' || result?.registrationRequired) return result
  if (!result?.user?.id) throw { code: 'APPLE_INVALID' }
  acceptAccount(result)
  return result
}

function acceptAccount(result) {
  renewing = null
  const { accessToken, refreshToken } = result
  if (native) save({ userId: result.user.id })
  else save({ accessToken, refreshToken, userId: result.user.id })
  user.value = result.user
}

export async function restore(signal) {
  if (native) session = await invoke('session.current', {}, signal)
  if (!hasSession()) return
  const profile = await api('users/me', { signal })
  if (!signal.aborted && profile.id === session?.userId) user.value = profile
}

export async function logout(signal) {
  await api('auth/logout', { body: {}, signal })
  clearSession()
}
