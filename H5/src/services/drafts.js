import { api, storagePrefix, user } from './api.js'
import { carriers } from './content.js'

export function blank(carrier = 'letter', recipientId = '', topic = '') {
  return {
    id: crypto.randomUUID(),
    recipientId,
    carrier,
    topic,
    body: '',
    requestId: crypto.randomUUID(),
    paper: 'classic',
    mediaId: null
  }
}

// 本机只暂存尚未得到服务器确认的修改，防止离开页面或网络中断丢失正文。
const syncing = new Map()
// 浏览器禁用持久化时，仍允许把当前编辑直接发往服务端。
const memoryQueue = new Map()
const versions = new Map()
function prefix(owner) {
  return storagePrefix + 'drafts.' + owner + '.'
}

export function queueDraft(draft) {
  const owner = user.value?.id
  if (!owner) return false
  const key = prefix(owner) + draft.id
  const previousId = versions.get(key)
  const remove = !draft.body.trim() && !draft.mediaId
  const data = JSON.stringify({ ...draft, previousId, remove })
  try {
    localStorage.setItem(key, data)
    memoryQueue.delete(key)
    return true
  } catch {
    memoryQueue.set(key, data)
    return false
  }
}

async function uploadChanges(owner) {
  const start = prefix(owner)
  const legacy = storagePrefix + 'draft.' + owner
  const changes = new Map()
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(start) || key === legacy) changes.set(key, localStorage.getItem(key))
    }
  } catch {
    // 仅使用当前页面尚未上传的内容。
  }
  for (const [key, value] of memoryQueue) {
    if (key.startsWith(start)) changes.set(key, value)
  }
  for (const [key, raw] of changes) {
    if (owner !== user.value?.id) return
    if (!raw) continue
    let change
    try {
      change = JSON.parse(raw)
    } catch {
      continue
    }
    if (!change?.requestId || !Object.hasOwn(carriers, change.carrier)) continue
    // 两种旧格式都沿用旧请求编号，重复迁移不会产生第二份草稿。
    change.id ||= change.requestId
    change.paper ||= 'classic'
    const slot = start + change.id
    if (change.remove) {
      const version = versions.get(slot) || change.previousId
      if (version) await deleteDraft(version)
      versions.delete(slot)
    } else {
      if (versions.has(slot)) change.previousId = versions.get(slot)
      await api('drafts', { method: 'PUT', body: change })
      versions.set(slot, change.requestId)
    }
    // 上传途中用户可能继续输入，只移除确实已经同步的那一版。
    const temporary = memoryQueue.get(key) === raw
    if (temporary) memoryQueue.delete(key)
    try {
      if (temporary || localStorage.getItem(key) === raw) localStorage.removeItem(key)
    } catch {
      // 服务端已确认，存储不可用时允许后续用相同请求号重试。
    }
  }
}

export async function syncDrafts() {
  const owner = user.value?.id
  if (!owner) return
  while (syncing.has(owner)) await syncing.get(owner)
  if (user.value?.id !== owner) return
  const work = uploadChanges(owner)
  syncing.set(owner, work)
  try {
    await work
  } finally {
    syncing.delete(owner)
  }
}

export async function loadDrafts(signal) {
  const owner = user.value.id
  await syncDrafts()
  if (user.value?.id !== owner || signal?.aborted) return []
  const items = await api('drafts', { signal })
  for (const item of items) versions.set(prefix(owner) + item.id, item.requestId)
  return items
}

export function deleteDraft(requestId, signal) {
  return api('drafts/' + encodeURIComponent(requestId), { method: 'DELETE', signal })
}

// 仅迁移当前账号在旧版浏览器隐藏的信件。服务器再次检查信件归属。
export async function syncHiddenLetters(signal) {
  const owner = user.value.id
  const start = storagePrefix + 'hidden.' + owner + '.'
  let keys
  try {
    keys = Object.keys(localStorage).filter((key) => key.startsWith(start))
  } catch {
    return
  }
  for (let i = 0; i < keys.length; i += 100) {
    if (signal.aborted || user.value?.id !== owner) return
    const batch = keys.slice(i, i + 100)
    const ids = batch.map((key) => key.slice(start.length))
    await api('letters/hidden', { method: 'PUT', body: { ids }, signal })
    for (const key of batch) localStorage.removeItem(key)
  }
}
