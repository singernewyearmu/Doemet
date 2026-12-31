import { api, user } from './api.js'

// 只保留当前账号最近使用的图片。原图和缩略图分别存放，切换账号或拉黑时一起清空。
const cache = new Map()
const pending = new Map()
const waiting = []
let running = 0
let bytes = 0

export function clearPhotos() {
  cache.clear()
  bytes = 0
  for (const job of pending.values()) job.controller.abort()
  pending.clear()
}

export function forgetPhoto(id, size) {
  const key = [user.value?.id, id, size].join(':')
  const entry = cache.get(key)
  if (entry) {
    bytes -= entry.image.size
    cache.delete(key)
  }
}

export function cachedPhoto(id, size) {
  const entry = cache.get([user.value?.id, id, size].join(':'))
  if (entry && entry.expires > Date.now()) return entry.image
  if (entry) forgetPhoto(id, size)
}

async function download(job) {
  const signal = job.controller.signal
  const { key, path } = job
  try {
    let image
    try {
      image = await api(path, { binary: true, signal })
    } catch (error) {
      // 临时断线和服务忙只重试一次。权限拒绝、资源已删除、离开页面时不重发。
      if (signal.aborted || (error.status && error.status < 500)) throw error
      await new Promise(resolve => setTimeout(resolve, 350))
      signal.throwIfAborted()
      image = await api(path, { binary: true, signal })
    }
    signal.throwIfAborted()
    if (!image.size || !image.type.startsWith('image/')) throw new Error('图片不可用')
    cache.set(key, { image, expires: Date.now() + 120000 })
    bytes += image.size
    while (cache.size > 96 || bytes > 12 * 1024 * 1024) {
      const oldest = cache.keys().next().value
      bytes -= cache.get(oldest).image.size
      cache.delete(oldest)
    }
    job.resolve(image)
  } catch (error) {
    job.reject(error)
  } finally {
    if (pending.get(key) === job) pending.delete(key)
    running--
    startWaiting()
  }
}

// 给消息、翻页等请求留出连接，避免大量头像挤占同一域名的下载队列。
function startWaiting() {
  while (running < 4 && waiting.length) {
    const job = waiting.shift()
    if (job.controller.signal.aborted) {
      job.reject(job.controller.signal.reason)
      continue
    }
    running++
    void download(job)
  }
}

export async function loadPhoto(id, size, signal) {
  signal.throwIfAborted()
  const key = [user.value?.id, id, size].join(':')
  const cached = cachedPhoto(id, size)
  if (cached) return cached

  let job = pending.get(key)
  if (!job) {
    let path = 'media/' + id + '/content'
    if (size) path += '?size=' + size
    job = { key, path, controller: new AbortController(), readers: 0 }
    job.promise = new Promise((resolve, reject) => {
      job.resolve = resolve
      job.reject = reject
    })
    pending.set(key, job)
    waiting.push(job)
    startWaiting()
  }

  // 同一张头像在多个消息气泡中共用一次请求。最后一个使用者离开才取消下载。
  job.readers++
  function release() {
    job.readers--
    if (job.readers === 0 && pending.get(key) === job) {
      pending.delete(key)
      job.controller.abort()
    }
  }
  signal.addEventListener('abort', release, { once: true })
  try {
    const image = await job.promise
    signal.throwIfAborted()
    return image
  } finally {
    signal.removeEventListener('abort', release)
  }
}
