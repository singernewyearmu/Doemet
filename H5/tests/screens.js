// 此入口只用于本地布局验收，所有接口数据独立，图片只取本地交接包。
import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../src/App.vue'
import { routes } from '../src/routes.js'
import { consent } from '../src/services/consent.js'
import { errorText, logout, user } from '../src/services/api.js'
import { dateTime, followDeviceLanguage, lang, preferredLanguage, t } from '../src/services/language.js'
import { installViewport } from '../src/services/viewport.js'
import '../src/styles/base.css'
import '../src/styles/entry.css'
import '../src/styles/home.css'
import '../src/styles/flow.css'

const query = new URLSearchParams(location.search)
const memoryHistory = createMemoryHistory()
const router = createRouter({ history: memoryHistory, routes })
// 模拟网页历史中的深度和返回地址，让按钮、手势与系统返回使用同一条路径。
const { push, replace } = memoryHistory
memoryHistory.push = (path, state) => {
  push(path, { ...state, back: memoryHistory.location, position: memoryHistory.state.position + 1 })
}
memoryHistory.replace = (path, state) => {
  replace(path, { ...memoryHistory.state, ...state, position: memoryHistory.state.position ?? 0 })
}
const response = await fetch('/tests/layout-data' + location.search)
if (!response.ok) throw new Error('布局验收服务不可用')
const { data, photos, rooms } = await response.json()
if (query.get('page') === 'live' && query.has('limitRooms')) {
  data.live = data.live.slice(0, Number(query.get('limitRooms')))
}
const initial = data['users/me']
if (query.get('page') === 'account/edit' && !query.has('newcomer')) {
  // 仅在独立验收页复现 s351 的资料和隐私开关，不写入线上账号。
  initial.birthday = '1997-04-18'
  Object.assign(initial.attributes, {
    showAge: true, gender: 'woman', showSchool: true, school: 'University of the Arts London',
    study: 'Visual communication', occupation: 'Illustrator', languages: 'English, Arabic',
    belief: 'Small acts of kindness matter.', askMe: 'Hidden bookshops and quiet walks.'
  })
}
if (query.has('newcomer')) {
  initial.bio = ''
  initial.attributes.interestIds = []
  data['users/me/friends'] = []
  data['users/me/requests'] = []
}
const person = data['users/luna']
const letter = data['letters/example']
const local = window.fetch.bind(window)
const currentPage = query.get('page') ?? 'discover'
if (currentPage === 'write' || query.has('matrix')) {
  if (query.has('funded')) data.wallet.balance = 205
  if (query.has('owned')) data['letters/papers'].owned = true
  initial.attributes.cityId = 'london'
  initial.attributes.timeZone = 'Asia/Tokyo'
}
// 展示用的待审瓶和本人真实提交在页面上完全相同，只有模拟服务知道哪个是占位。
const showcaseBottle = { ...data['bottles/own?scope=mine'], id: 'showcase' }
if (query.has('showcase') && !query.has('pending')) {
  data['bottles?scope=mine'].unshift(showcaseBottle)
  data['bottles/showcase?scope=mine'] = showcaseBottle
}
// 公开选集和普通动态都按双方当前关系显示操作。
if (currentPage === 'discover' || query.has('matrix')) {
  const first = query.has('collection') || query.has('newcomer') ? 0 : 2
  for (const item of data['discover?scope=all'].slice(first)) {
    item.curated = true
    const author = data['users/' + item.ownerId]
    if (author && query.has('newcomer')) {
      author.relationship = 'none'
      author.request = null
    }
  }
}
// 用同一组交接素材区分视频观看与封面群聊，所有消息都留在独立验收页面。
if (currentPage === 'room/watch' || query.has('matrix')) {
  const room = data['live/theo/sync']
  const host = { id: room.hostId, displayName: room.displayName, avatarId: room.avatarId }
  if (!query.has('ended')) {
    data['live/watch/sync'] = {
      ...room, id: 'watch', videoLive: true, hostOnline: true,
      members: [host, initial], memberCount: 3600, viewCount: 123455
    }
  }
  data['plaza?room=watch'] = data['plaza?room=theo'].slice(-5)
}
if (currentPage === 'email') consent.value = true
if (!['', 'welcome', 'guidelines', 'login', 'email'].includes(currentPage)) user.value = initial
if (query.has('safe')) {
  document.documentElement.style.setProperty('--safe-top', '59px')
  document.documentElement.style.setProperty('--safe-bottom', '34px')
}
// 隔离验收页内的操作，不向用户账号写入。
const uploads = new Map()
let failNextMessage = query.has('retry')
let failSavedLetters = false
let failUnsaveMoment = false
let registrations = 0
let profileDelay
let introductionAttempts = 0
let videoStarts = 0
let videoEnds = 0
let hostVisit
let resumedVisit
const roomViews = new Set()
const theoHeartbeats = []
let dailyIndex = 0
let nextRequests = 0
let newcomerFault = ''
let deleteMomentRequests = 0
let editMomentRequests = 0
let publishMomentRequests = 0
let submitBottleRequests = 0
let reportsSent = 0
let blocksSent = 0
let unlockRequests = 0
let deliveryRequests = 0
const resetsAt = Date.now() + 86400000
const reads = []
window.fetch = async (path, options) => {
  const key = String(path).split('api/v2/')[1]
  if (key && options.method === 'GET') reads.push(key)
  if (key === 'letters/papers/unlock') {
    unlockRequests++
    const papers = data['letters/papers']
    if (JSON.parse(options.body).expectedPrice !== papers.price)
      return Response.json({ error: { code: 'PRICE_CHANGED' } }, { status: 409 })
    if (!papers.owned) {
      if (data.wallet.balance < papers.price)
        return Response.json({ error: { code: 'INSUFFICIENT_BALANCE' } }, { status: 400 })
      data.wallet.balance -= papers.price
      papers.owned = true
    }
    return Response.json({ data: { owned: true, balance: data.wallet.balance } })
  }
  if (key === 'letters/quote') {
    const { carrier } = JSON.parse(options.body)
    const expectedPrice = data['letters/papers'].prices[carrier]
    return Response.json({ data: { carrier, expectedPrice, zone: 'Asia/Tokyo', arrivalAt: '2026-12-31T13:00:00Z' } })
  }
  if (key === 'letters' && options.method === 'POST') {
    deliveryRequests++
    return Response.json({ error: { code: 'INSUFFICIENT_BALANCE' } }, { status: 400 })
  }
  if (key === 'reports' && options.method === 'POST') {
    reportsSent++
    return Response.json({ data: { id: 'e2ec8220-a3a8-4029-80ef-22f22ef93f82' } })
  }
  if (key === 'bottles' && options.method === 'POST') {
    submitBottleRequests++
    const mine = data['bottles?scope=mine']
    const body = JSON.parse(options.body)
    if (!body.confirmPublic) return Response.json({ error: { code: 'CONFIRM_PUBLIC' } }, { status: 422 })
    const previous = mine.find(item => item.requestId && item.requestId === body.requestId)
    if (previous) return Response.json({ data: { id: previous.id, status: previous.status } })
    if (mine.some(item => item.userId === initial.id && item.status === 'pending' && item !== showcaseBottle))
      return Response.json({ error: { code: 'BOTTLE_PENDING' } }, { status: 409 })
    const id = crypto.randomUUID()
    const bottle = {
      ...body, id, status: 'pending', createdAt: new Date().toISOString(),
      userId: initial.id, displayName: initial.displayName, avatarId: initial.avatarId
    }
    const placeholder = mine.indexOf(showcaseBottle)
    if (placeholder >= 0) {
      mine.splice(placeholder, 1)
      delete data['bottles/showcase?scope=mine']
    }
    mine.unshift(bottle)
    data['bottles/' + id + '?scope=mine'] = bottle
    data.drafts = data.drafts.filter(item => item.requestId !== body.requestId)
    return Response.json({ data: { id, status: bottle.status } }, { status: 201 })
  }
  const removal = key?.match(/^bottles\/([^/]+)\?status=(pending|published)$/)
  if (removal && options.method === 'DELETE') {
    const [, id, status] = removal
    const bottle = data['bottles/' + id + '?scope=mine']
    if (bottle?.status !== status || bottle.userId !== initial.id)
      return Response.json({ error: { code: 'ALREADY_HANDLED' } }, { status: 409 })
    delete data['bottles/' + id + '?scope=mine']
    delete data['bottles/' + id]
    data.bottles = data.bottles.filter(item => item.id !== id)
    data['bottles?scope=mine'] = data['bottles?scope=mine'].filter(item => item.id !== id)
    return Response.json({ data: { deleted: true } })
  }
  if (key === 'discover' && options.method === 'POST') {
    publishMomentRequests++
    const mine = data['discover?scope=mine']
    const body = JSON.parse(options.body)
    if (!body.requestId || !body.body?.trim())
      return Response.json({ error: { code: 'VALIDATION_ERROR' } }, { status: 422 })
    if (body.mediaId && !uploads.has(body.mediaId))
      return Response.json({ error: { code: 'INVALID_MEDIA' } }, { status: 422 })
    const previous = mine.find(item => item.requestId === body.requestId)
    if (previous) return Response.json({ data: previous })
    const post = {
      ...body, id: crypto.randomUUID(), ownerId: initial.id, displayName: initial.displayName,
      avatarId: initial.avatarId, publishedAt: new Date().toISOString()
    }
    mine.unshift(post)
    return Response.json({ data: post }, { status: 201 })
  }
  if (key === 'discover?scope=all' || key === 'discover/next') {
    const posts = data['discover?scope=all']
    if (key === 'discover/next') {
      nextRequests++
      const body = JSON.parse(options.body)
      if (newcomerFault === 'empty-before') {
        newcomerFault = ''
        return Response.json({ data: [] })
      }
      if (body.currentId === posts[dailyIndex]?.id && body.resetsAt === resetsAt && dailyIndex + 1 < posts.length)
        dailyIndex++
      if (newcomerFault === 'empty-after') {
        newcomerFault = ''
        return Response.json({ data: [] })
      }
      // 模拟进度已保存，但客户端没有收到第一次成功响应。
      if (query.has('matrix') && nextRequests === 1)
        return Response.json({ error: { code: 'UNAVAILABLE' } }, { status: 503 })
    }
    const dataForToday = posts.slice(dailyIndex).map((post, i) => ({
      ...post, dailyPosition: dailyIndex + i + 1, dailyTotal: posts.length, resetsAt, serverNow: Date.now()
    }))
    if (newcomerFault === 'single') {
      newcomerFault = ''
      return Response.json({ data: dataForToday.slice(0, 1) })
    }
    return Response.json({ data: dataForToday })
  }
  // 注册验收只走内存数据。分别模拟邮箱冲突和注册成功后资料暂时不可用。
  if (key === 'auth/register') {
    registrations++
    if (query.has('matrix') && registrations === 1)
      return Response.json({ error: { code: 'CONFLICT' } }, { status: 409 })
    return Response.json({ data: { user: data['users/me'] } }, { status: 201 })
  }
  if (key === 'onboarding/me' && profileDelay) {
    await profileDelay
    return Response.json({ error: { code: 'UNAVAILABLE' } }, { status: 503 })
  }
  if (key === 'onboarding/me' && query.has('slowSetup'))
    await new Promise(resolve => setTimeout(resolve, 3500))
  if (key === 'discover?scope=mine') {
    const saved = data['discover?scope=saved']
    const mine = data[key].map(item => ({ ...item, saved: saved.some(post => post.id === item.id) }))
    return Response.json({ data: mine })
  }
  if (options.method === 'PUT' && /^discover\/[^/]+$/.test(key)) {
    const id = key.split('/')[1]
    const mine = data['discover?scope=mine']
    const post = mine.find(item => item.id === id && item.ownerId === initial.id)
    if (!post) return Response.json({ error: { code: 'NOT_FOUND' } }, { status: 404 })
    const { body, mediaId } = JSON.parse(options.body)
    if (!body?.trim() || (mediaId !== post.mediaId && !uploads.has(mediaId)))
      return Response.json({ error: { code: 'VALIDATION_ERROR' } }, { status: 422 })
    editMomentRequests++
    if (query.has('matrix') && editMomentRequests === 1)
      return Response.json({ error: { code: 'UNAVAILABLE' } }, { status: 503 })
    const saved = data['discover?scope=saved']
    const result = { ...post, body, mediaId, saved: saved.some(item => item.id === id) }
    data['discover?scope=mine'] = mine.map(item => item.id === id ? result : item)
    data['discover?scope=saved'] = saved.map(item => item.id === id ? result : item)
    return Response.json({ data: result })
  }
  if (options.method === 'DELETE' && /^discover\/[^/]+$/.test(key)) {
    const id = key.split('/')[1]
    const mine = data['discover?scope=mine']
    if (!mine.some(item => item.id === id && item.ownerId === initial.id))
      return Response.json({ error: { code: 'NOT_FOUND' } }, { status: 404 })
    deleteMomentRequests++
    if (query.has('matrix') && deleteMomentRequests === 1)
      return Response.json({ error: { code: 'UNAVAILABLE' } }, { status: 503 })
    data['discover?scope=mine'] = mine.filter(item => item.id !== id)
    data['discover?scope=saved'] = data['discover?scope=saved'].filter(item => item.id !== id)
    return Response.json({ data: { deleted: true } })
  }
  if (key?.startsWith('discover/') && key.endsWith('/favorite')) {
    if (failUnsaveMoment && options.method === 'DELETE') {
      failUnsaveMoment = false
      return Response.json({ error: { code: 'UNAVAILABLE' } }, { status: 503 })
    }
    const posts = data['discover?scope=all'].concat(data['discover?scope=mine'])
    const post = posts.find(item => item.id === key.split('/')[1])
    const items = data['discover?scope=saved'].filter(item => item.id !== post.id)
    const saved = options.method === 'PUT'
    if (saved) items.unshift(post)
    data['discover?scope=saved'] = items
    return Response.json({ data: { active: saved } })
  }
  if (key === 'letters?box=saved') {
    if (failSavedLetters) {
      failSavedLetters = false
      return Response.json({ error: { code: 'UNAVAILABLE' } }, { status: 503 })
    }
    return Response.json({ data: letter.saved ? [letter] : [] })
  }
  // 收件人只可用旅程接口查看在途信息，普通详情接口仍不可读。
  if (key === 'letters/incoming')
    return Response.json({ error: { code: 'NOT_FOUND' } }, { status: 404 })
  if (key === 'users/luna/block' && options.method === 'PUT') {
    blocksSent++
    if (query.has('retryBlock') && blocksSent === 1)
      return Response.json({ error: { code: 'UNAVAILABLE' } }, { status: 503 })
    data['discover?scope=all'] = data['discover?scope=all'].filter(post => post.ownerId !== person.id)
    return Response.json({ data: { blocked: true } })
  }
  if (key === 'drafts' && options.method === 'PUT') {
    const item = JSON.parse(options.body)
    data.drafts = [item, ...data.drafts.filter((entry) => entry.id !== item.id)]
    return Response.json({ data: { requestId: item.requestId } })
  }
  if (key?.startsWith('drafts/') && options.method === 'DELETE') {
    data.drafts = data.drafts.filter((entry) => entry.requestId !== key.slice(7))
    return Response.json({ data: { removed: true } })
  }
  if (key === 'media/upload' && options.body instanceof FormData) {
    const id = crypto.randomUUID()
    uploads.set(id, options.body.get('file'))
    return Response.json({ data: { id } })
  }
  if (key === 'live' && options.method === 'GET') {
    const now = Date.now()
    data.live = data.live.filter(room => !room.offlineUntil || Date.parse(room.offlineUntil) > now)
    return Response.json({ data: data.live.map(room => ({ ...room, serverNow: new Date(now).toISOString() })) })
  }
  if (key === 'live' && options.method === 'POST') {
    videoStarts++
    const { mode, title, coverId, requestId } = JSON.parse(options.body)
    if (mode !== 'video' || !title?.trim() || !uploads.has(coverId) || !requestId)
      return Response.json({ error: { code: 'VALIDATION_ERROR' } }, { status: 422 })
    const id = crypto.randomUUID()
    const startedAt = new Date().toISOString()
    const room = {
      id,
      startedAt,
      serverNow: startedAt,
      offlineUntil: null,
      hostId: initial.id,
      hostOnline: true,
      videoLive: true,
      displayName: initial.displayName,
      avatarId: initial.avatarId,
      coverId,
      title
    }
    data.live.unshift(room)
    const members = [initial]
    let comments = []
    if (query.has('matrix')) {
      members.push({ id: person.id, displayName: person.displayName, avatarId: person.avatarId, muted: false })
    } else if (query.has('broadcast')) {
      // 主播预览复用本地信箱人物和房间发言，用于核对眼睛按钮及观众管理布局。
      const messages = data['plaza?room=theo']
      for (const item of messages) {
        if (members.some(member => member.id === item.authorId)) continue
        members.push({ id: item.authorId, displayName: item.displayName, avatarId: item.avatarId, muted: false })
        comments.push(item)
        if (comments.length === 3) break
      }
    }
    data['live/' + id + '/sync'] = { ...room, members, memberCount: members.length, viewCount: 0, signals: [] }
    data['plaza?room=' + id] = comments
    return Response.json({ data: { id, videoLive: true, coverId } })
  }
  if (key?.startsWith('live/') && key.endsWith('/control')) {
    const id = key.split('/')[1]
    const room = data['live/' + id + '/sync']
    const { action, target, visitId } = JSON.parse(options.body)
    const card = data.live.find(item => item.id === id)
    if (action === 'end' && room?.hostId === initial.id) {
      videoEnds++
      data.live = data.live.filter(item => item.id !== id)
      delete data['live/' + id + '/sync']
      return Response.json({ data: { ended: true } })
    }
    if (room?.hostId !== initial.id) return Response.json({ data: { left: true } })
    if (action === 'pause' || action === 'leave') {
      if (!visitId || visitId !== hostVisit)
        return Response.json({ error: { code: 'LIVE_ACTIVE' } }, { status: 409 })
      const now = Date.now()
      const serverNow = new Date(now).toISOString()
      const offlineUntil = new Date(now + 60000).toISOString()
      Object.assign(card, { videoLive: false, hostOnline: 0, offlineUntil, serverNow })
      Object.assign(room, card)
      if (action === 'pause') return Response.json({ data: { paused: true, offlineUntil, serverNow } })
      return Response.json({ data: { left: true } })
    }
    if (action === 'resume') {
      if (!card?.offlineUntil || Date.parse(card.offlineUntil) <= Date.now())
        return Response.json({ error: { code: 'ROOM_ENDED' } }, { status: 410 })
      resumedVisit = visitId
      Object.assign(card, { videoLive: true, hostOnline: 1, offlineUntil: null })
      Object.assign(room, card)
      return Response.json({ data: { id, videoLive: true, coverId: card.coverId, startedAt: card.startedAt } })
    }
    const member = room.members.find(item => item.id === target)
    if (!member || member.id === room.hostId)
      return Response.json({ error: { code: 'NOT_FOUND' } }, { status: 404 })
    if (action === 'kick') {
      room.members = room.members.filter(item => item !== member)
      room.memberCount = room.members.length
    } else if (action === 'mute' || action === 'unmute') {
      member.muted = action === 'mute'
    } else {
      return Response.json({ error: { code: 'INVALID_ACTION' } }, { status: 422 })
    }
    return Response.json({ data: { updated: true } })
  }
  if (key?.startsWith('live/') && key.endsWith('/sync')) {
    const room = data[key]
    if (!room || Date.parse(room.offlineUntil) <= Date.now())
      return Response.json({ error: { code: 'ROOM_ENDED' } }, { status: 410 })
    const { viewId, visitId, signal, broadcasting } = JSON.parse(options.body)
    if (signal) return Response.json({ data: { sent: true, viewCount: room.viewCount } })
    if (room.hostId === initial.id && broadcasting) hostVisit = visitId
    room.serverNow = new Date().toISOString()
    // 重连会更换连接编号，只有新的页面访问才累计。房主自己的心跳不计入观看次数。
    if (room.id === 'theo' && query.has('matrix')) theoHeartbeats.push({ viewId, visitId })
    const visit = room.id + '/' + (viewId || visitId)
    if (room.hostId !== initial.id && !roomViews.has(visit)) {
      roomViews.add(visit)
      room.viewCount++
    }
    return Response.json({ data: room })
  }
  if (key?.startsWith('plaza?room=') && key.includes('&requestId=') && typeof options.body === 'string') {
    if (failNextMessage) {
      failNextMessage = false
      return Response.json({ error: { code: 'UNAVAILABLE' } }, { status: 503 })
    }
    const [room, id] = key.split('&requestId=')
    if (!data[room].some((item) => item.id === id)) {
      data[room].push({
        id,
        authorId: initial.id,
        displayName: initial.displayName,
        avatarId: initial.avatarId,
        body: JSON.parse(options.body).body
      })
    }
    return Response.json({ data: { id } })
  }
  if (key?.startsWith('media/')) {
    const upload = uploads.get(key.split('/')[1])
    if (upload) return new Response(upload)
    if (query.has('slowPhoto') && key.startsWith('media/portrait-june-sunshine/')) {
      await new Promise((resolve) => setTimeout(resolve, 650))
    }
    const photo = photos[key.split('/')[1]]
    if (photo?.startsWith('moment-')) return local('/tests/moment-photos/' + photo.slice(7) + '.webp')
    if (photo?.startsWith('live-')) return local('/tests/live-covers/' + photo.slice(5) + '.webp')
    if (photo) return local('/art/06-photos/' + photo + '.avif')
  }
  if (key === 'letters/example/save') {
    letter.saved = options.method === 'PUT'
    return Response.json({ data: { saved: letter.saved } })
  }
  if (key === 'letters/example/read') letter.readAt = new Date().toISOString()
  const sending = key?.match(/^users\/([^/]+)\/requests$/)
  if (sending && options.method === 'POST') {
    const recipient = data['users/' + sending[1]]
    if (recipient === person) {
      introductionAttempts++
      if (introductionAttempts === 1 && (query.has('matrix') || query.has('retry')))
        return Response.json({ error: { code: 'UNAVAILABLE' } }, { status: 503 })
    }
    const request = {
      id: crypto.randomUUID(),
      senderId: data['users/me'].id,
      recipientId: recipient.id,
      message: JSON.parse(options.body).message,
      createdAt: new Date().toISOString(),
      status: 'pending'
    }
    data['users/me/requests'] = [request, ...data['users/me/requests']]
    recipient.request = { ...request, incoming: false }
    return Response.json({ data: request }, { status: 201 })
  }
  const handling = key?.match(/^users\/me\/requests\/([^/]+)\/(accept|reject|cancel)$/)
  if (handling && options.method === 'POST') {
    const [, id, action] = handling
    const request = data['users/me/requests'].find(item => item.id === id)
    if (!request || (action === 'cancel' ? request.senderId : request.recipientId) !== initial.id)
      return Response.json({ error: { code: 'NOT_FOUND' } }, { status: 404 })
    if (request.status !== 'pending')
      return Response.json({ error: { code: 'ALREADY_HANDLED' } }, { status: 409 })
    const peerId = request.senderId === initial.id ? request.recipientId : request.senderId
    const peer = data['users/' + peerId]
    request.status = { accept: 'accepted', reject: 'declined', cancel: 'cancelled' }[action]
    peer.request = null
    if (action === 'accept') {
      peer.relationship = 'friends'
      data['users/me/friends'].unshift(peer)
    }
    return Response.json({ data: { id, status: request.status } })
  }
  if (key?.startsWith('users/') && key.endsWith('/connection') && options.method === 'DELETE') {
    const id = key.split('/')[1]
    data['users/' + id].relationship = 'none'
    data['users/me/friends'] = data['users/me/friends'].filter(item => item.id !== id)
    return Response.json({ data: { removed: true } })
  }
  return Response.json({ data: data[key] ?? [] })
}
if (query.has('lang')) lang.value = query.get('lang') === 'ar' ? 'ar' : 'en'
else followDeviceLanguage()
installViewport()
await router.push(query.has('matrix') ? '/' : '/' + currentPage)
const app = createApp(App)
app.config.globalProperties.$t = t
app.use(router)
app.mount('#app')
if (currentPage === 'account/friends' && query.has('tab') && !query.has('matrix')) {
  const index = ['pals', 'requests', 'sent'].indexOf(query.get('tab'))
  await nextTick()
  document.querySelectorAll('.account .segments button')[index]?.click()
}
const badge = document.createElement('small')
badge.textContent = 'Layout only'
badge.style.cssText =
  'position:fixed;top:6px;left:50%;transform:translateX(-50%);color:#bda9c5;font:10px system-ui;pointer-events:none'
document.body.append(badge)

// 用本地画布和静音轨道模拟设备，主播私密预览也不访问真实摄像头或麦克风。
async function previewStream(photo, withMicrophone = false) {
  const image = new Image()
  image.src = '/art/06-photos/' + photos[photo] + '.avif'
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const context = canvas.getContext('2d')
  const source = canvas.captureStream(5)
  let audio
  if (withMicrophone) {
    audio = new AudioContext()
    source.addTrack(audio.createMediaStreamDestination().stream.getAudioTracks()[0])
  }
  const paintFrame = () => context.drawImage(image, 0, 0)
  paintFrame()
  const redraw = setInterval(paintFrame, 200)
  const removeHook = router.afterEach(() => {
    clearInterval(redraw)
    for (const track of source.getTracks()) track.stop()
    audio?.close()
    removeHook()
  })
  return source
}

// 通过和相册相同的文件输入事件选中一张本地封面，不读取设备照片。
async function chooseLiveCover(name) {
  const input = document.querySelector('.room-form input[type=file][data-purpose=cover]')
  const response = await local('/tests/live-covers/' + name + '.webp')
  const files = new DataTransfer()
  files.items.add(new File([await response.blob()], name + '.webp', { type: 'image/webp' }))
  input.files = files.files
  input.dispatchEvent(new Event('change', { bubbles: true }))
  await nextTick()
}

if (currentPage === 'host' && !query.has('matrix')) {
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia: options => previewStream('river', !!options.audio) }
  })
  const broadcast = query.has('broadcast')
  if (query.has('cover') || query.has('ready') || broadcast) {
    const input = document.getElementById('live-title')
    input.value = broadcast ? 'Winter in the mountains' : 'Winter walk'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    if (query.has('cover') || broadcast) await chooseLiveCover('river')
    await nextTick()
  }
  if (query.has('ready') || broadcast) {
    const button = document.querySelector('.room-form .primary')
    button.click()
    const deadline = performance.now() + 6000
    while (performance.now() < deadline) {
      await new Promise(resolve => requestAnimationFrame(resolve))
      if (!button.disabled && document.querySelector('.private-badge')) break
    }
    if (button.disabled || button.textContent.trim() !== t('Start live') || uploads.size || videoStarts)
      throw new Error('开播前检查未正确进入私密预览')
    if (broadcast) button.click()
  }
}
if (currentPage === 'room/watch' && !query.has('connecting') && !query.has('ended')) {
  const source = await previewStream('theo')
  const video = document.querySelector('.community > video')
  video.srcObject = source
  await video.play()
}

// 用写信页的真实按钮进入选纸器，独立预览不读写登录用户的草稿。
if (currentPage === 'write' && query.has('paper') && !query.has('matrix')) {
  const deadline = performance.now() + 5000
  while (!document.querySelector('.compose .wallet') && performance.now() < deadline)
    await new Promise(resolve => requestAnimationFrame(resolve))
  document.querySelector('.compose .wallet')?.click()
}

// 分辨率检查由外层测试页驱动，逐页挂载真实组件并记录可见的溢出。
if (query.has('matrix') && parent !== window) {
  // 个人页会删除其中一条，另保留初始两条供发布后定位检查。
  const originalMoments = data['discover?scope=mine'].slice()
  // 旧账号后续会拉黑一名作者，新账号的八条推荐需要独立保存。
  const newcomerPosts = data['discover?scope=all'].map(post => ({ ...post, curated: true }))
  const pages = [
    '',
    'welcome',
    'community-guidelines',
    'guidelines',
    'login',
    'email',
    'setup',
    'account/edit',
    'discover',
    'person/luna',
    'post',
    'live',
    'room/theo',
    'room/sofia',
    'room/river',
    'room/watch',
    'host',
    'world',
    'inbox',
    'inbox?box=travelling',
    'inbox?box=bottles',
    'inbox?box=mine',
    'letter/example',
    'letter/flight',
    'letter/sent?box=sent',
    'letter/whisper?box=inbox',
    'letter/shore?box=bottles',
    'letter/own?box=mine',
    'write',
    'profile',
    'account/friends',
    'account/drafts',
    'account/settings',
    'account/blocked',
    'account/delivery',
    'account/wallet',
    'account/reports',
    'account/delete',
    'terms',
    'privacy'
  ]
  let checks = 0
  const problems = []
  // 直接核对页面文案，避免翻译缺失时原样返回键名也能通过检查。
  const chatStatus = lang.value === 'ar' ? 'دردشة نشطة' : 'Active chat'
  const offlineStatus = lang.value === 'ar' ? 'غير متصل' : 'Offline'
  const publicMoment = lang.value === 'ar' ? '· لحظة عامة' : '· Public moment'
  const viewsLabel = lang.value === 'ar' ? 'المشاهدات' : 'Views'
  const firstRoomViews = { theo: 12345, sofia: 1000, river: 9 }
  function checkViews(count, label) {
    const eye = document.querySelector('.room-count')
    const number = count.toLocaleString(lang.value)
    if (eye?.querySelector('bdi')?.textContent !== number || eye.getAttribute('aria-label') !== viewsLabel + ' ' + number)
      problems.push('views ' + label)
  }
  const untranslated = new Set()
  const animated = !matchMedia('(prefers-reduced-motion: reduce)').matches
  const locales = [
    [{ languages: ['fr', 'ar-EG', 'en'] }, 'ar'],
    [{ languages: ['en-US', 'ar-SA'] }, 'en'],
    [{ languages: ['AR_Arab_SA'] }, 'ar'],
    [{ languages: [], language: 'ar' }, 'ar'],
    [{ languages: ['fr-FR'] }, 'en']
  ]
  for (const [device, expected] of locales) {
    if (preferredLanguage(device) !== expected) problems.push('locale ' + JSON.stringify(device))
  }
  async function paint() {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    // 在页面和弹窗就位后测量，动画中间帧的位移不属于布局溢出。
    const moving = document.querySelectorAll(
      '.navigation[data-motion] > .screen, dialog[open], .paper-slide, .inbox > .mail-panels, ' +
      '.discover > :is(.moment-stage, .moment-actions, .moments-empty)'
    )
    const animations = Array.from(moving).flatMap((node) => node.getAnimations())
    await Promise.allSettled(animations.map((animation) => animation.finished))
  }
  // 多个尺寸并行验收时，两帧内不一定完成首轮读取。仅在进入下一级前等待当前页可操作。
  async function waitForContent(selector) {
    const deadline = performance.now() + 5000
    while (!document.querySelector(selector) && performance.now() < deadline) await paint()
    if (!document.querySelector(selector)) problems.push('content timeout ' + selector)
  }
  // 慢图会延长开信动画，上一张卡片还可能在退场。每日推荐需同时等到按钮解锁。
  async function settleCard(requireNext = false) {
    const deadline = performance.now() + 5500
    do {
      await paint()
      const home = document.querySelector('main.discover')
      if (home?.querySelector('.moment-stage[aria-busy="true"], .previous-moment')) continue
      if (!requireNext || home?.querySelector('.next-post:enabled')) return
    } while (performance.now() < deadline)
    problems.push('moment delivery timeout')
  }
  function checkOutgoingFlight(detail) {
    const flight = data['letters/flight']
    if (detail?.querySelector('.page-header h1')?.textContent !== t('Your travelling letter') ||
        detail.querySelector('.postcard .paper')?.textContent.trim() !== flight.body ||
        detail.querySelector(':scope > button.secondary')?.textContent.trim() !== t('Cancel journey') ||
        !detail.textContent.includes(dateTime(flight.arrivalAt, flight.zone)) ||
        detail.querySelector('.journey, :scope > .row'))
      problems.push('outgoing letter content, delivery and cancellation')
  }
  async function checkBroadcastViewers(room) {
    const state = data['live/' + room.id + '/sync']
    const viewer = state.members.find(item => item.id === person.id)
    const manage = document.querySelector('.broadcast-header button.room-count')
    if (!viewer || manage?.getAttribute('aria-label') !== t('Manage viewers') ||
        manage.querySelector('bdi')?.textContent !== (1).toLocaleString(lang.value))
      return problems.push('broadcast viewer count')
    manage.click()
    await paint()
    const dialog = document.querySelector('dialog.live-viewers[open]')
    const row = dialog?.querySelector('.viewer-row')
    if (dialog?.querySelector('h2')?.textContent.trim() !== t('Viewers') || !dialog.querySelector('.close') ||
        dialog.querySelectorAll('.viewer-row').length !== 1 || !row.textContent.includes(viewer.displayName) ||
        !row.querySelector('.moderate') || !row.querySelector('.remove-viewer')) {
      dialog?.close()
      return problems.push('broadcast audience')
    }
    inspect('broadcast-viewers')
    for (const muted of [true, false]) {
      row.querySelector('.moderate').click()
      await paint()
      const action = row.querySelector('.moderate')
      const moderation = t(muted ? 'Unmute comments' : 'Mute comments')
      const expected = lang.value === 'ar' ? moderation : t(muted ? 'Unmute' : 'Mute')
      if (viewer.muted !== muted || action?.textContent.trim() !== expected ||
          action?.getAttribute('aria-label') !== moderation + ' · ' + viewer.displayName)
        problems.push('broadcast moderate ' + muted)
    }
    row.querySelector('.remove-viewer').click()
    await paint()
    if (state.members.includes(viewer) || dialog.querySelector('.viewer-row') ||
        manage.querySelector('bdi')?.textContent !== (0).toLocaleString(lang.value))
      problems.push('broadcast remove viewer')
    dialog.querySelector('.close').click()
    await paint()
    if (dialog.open) problems.push('broadcast close viewers')
  }
  app.config.errorHandler = (error) => problems.push(String(error))
  async function fillRegistration(address) {
    consent.value = true
    const form = document.querySelector('.auth-form form')
    function fill(input, value) {
      input.value = value
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
    fill(form.querySelector('input[type=email]'), address)
    form.requestSubmit()
    await paint()
    form.querySelector('.text-button').click()
    await paint()
    const password = form.querySelector('#password')
    fill(password, 'temporary-value')
    form.querySelector('input[type=checkbox]').click()
    return { form, password }
  }
  async function openProfileOptions() {
    const name = document.querySelector('.person-summary h2').textContent.trim()
    document.querySelector('.person .page-header .glass').click()
    await paint()
    const menu = document.querySelector('.profile-options[open]')
    const rows = menu?.querySelectorAll('button')
    const rect = menu?.getBoundingClientRect()
    if (menu?.querySelector('h2')?.textContent !== t('Options') || rows.length !== 3 ||
        rows[0].textContent.trim() !== t('Report user') ||
        rows[1].textContent.trim() !== t('Block {name}').replace('{name}', name) ||
        rows[2].textContent.trim() !== t('Cancel') ||
        rows[0].offsetHeight !== 76 || rows[1].offsetHeight !== 76 ||
        Math.abs(rect.height - 307) > 1 ||
        Math.abs((rect.left + rect.right) / 2 - innerWidth / 2) > 1 ||
        Math.abs((rect.top + rect.bottom) / 2 - innerHeight / 2) > 1)
      problems.push('profile options')
    return menu
  }
  async function submitReport(safety) {
    const reason = safety.querySelector('select')
    reason.selectedIndex = 1
    reason.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    safety.querySelector('form .primary').click()
    await paint()
    const submit = safety.querySelector('.primary')
    submit.click()
    submit.click()
    await paint()
  }
  function inspect(page) {
    checks++
    const main =
      document.querySelector('.shared-moment[open], .safety[open], .delete-moment[open]') ||
      document.querySelector('dialog[open]') ||
      document.querySelector('main')
    if (!main) {
      problems.push(page + ' missing')
      return
    }
    if (!!document.querySelector('.tab-bar') !== !!router.currentRoute.value.meta.tab)
      problems.push(page + ' tab')
    for (const node of [
      main,
      ...main.querySelectorAll(
        'input:not([type=file]),textarea,select,button,a,section,fieldset,article,h1,h2,.row,.postcard'
      )
    ]) {
      const rect = node.getBoundingClientRect()
      if (!rect.width || node.closest('dialog:not([open]),.paper-peek')) continue
      // 横向滚动列表里的非首张卡片可以在视口外，列表本身仍需在屏幕内。
      if (node.closest('.live-covers > a:not(:first-child)')) continue
      // 广场里的消息轨道跨越屏幕，单独核对气泡尺寸、容器裁切和火焰边界。
      if (node.closest('.lane')) continue
      const scrollingScene = node.matches('.plaza-scene') && getComputedStyle(node).overflowX === 'hidden'
      if (
        rect.left < -1 ||
        rect.right > innerWidth + 1 ||
        (!scrollingScene && node.scrollWidth > node.clientWidth + 2 && node.clientWidth > 0 && node.tagName !== 'INPUT')
      )
        problems.push(
          page + ' ' + node.tagName + ' ' + node.className + ' ' + node.scrollWidth + '/' + node.clientWidth
        )
    }
    if (lang.value === 'ar')
      for (const line of main.innerText.split('\n'))
        if (/[a-z]{3}/i.test(line) && !line.includes('/')) untranslated.add(line.slice(0, 75))
  }
  async function checkOwnMoment(detail, tile) {
    const original = originalMoments[0]
    const author = detail.querySelector('.detail-author')
    const ownPath = '/person/' + initial.id
    if (detail.querySelector('h1')?.textContent !== t('A little moment') ||
        author?.getAttribute('href') !== ownPath || author?.querySelector('bdi')?.textContent !== initial.displayName ||
        !author?.querySelector('small')?.textContent || !author?.querySelector('.face-icon') ||
        detail.querySelector('.detail-caption')?.textContent !== original.body ||
        detail.querySelectorAll('.photo-actions button').length !== 3 || detail.querySelector('.safety'))
      problems.push('own moment metadata')
    author?.click()
    await paint()
    if (router.currentRoute.value.path !== ownPath) return problems.push('own moment author link')
    if (!document.querySelector('.person a[href="/account/edit"]') || document.querySelector('.own-moment[open]'))
      problems.push('own public profile')
    router.back()
    await paint()
    if (!detail.open || detail.querySelector('.detail-caption')?.textContent !== original.body)
      return problems.push('own moment return from profile')

    const favorite = detail.querySelector('.photo-actions [aria-pressed]')
    const edit = detail.querySelector('.photo-actions button:nth-child(2)')
    if (favorite?.getAttribute('aria-pressed') !== 'false' || edit?.getAttribute('aria-label') !== t('Edit post'))
      return problems.push('own moment tools')
    favorite.click()
    await paint()
    if (favorite.getAttribute('aria-pressed') !== 'true' || data['discover?scope=saved'][0]?.id !== original.id)
      problems.push('save own moment')
    edit.click()
    await paint()
    inspect('edit-own-moment')
    const field = detail.querySelector('textarea')
    const picker = detail.querySelector('input[type=file][data-purpose="moment"]')
    const save = detail.querySelector('form .primary')
    if (detail.querySelector('h1')?.textContent !== t('Edit your moment') ||
        field?.value !== original.body || !picker || !save) return problems.push('own editor contents')
    field.value = '   '
    field.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    if (!save.disabled) problems.push('empty own caption')
    detail.querySelector('.page-header button').click()
    await paint()
    if (!detail.open || detail.querySelector('.detail-caption')?.textContent !== original.body || editMomentRequests)
      return problems.push('cancel own edit')

    detail.querySelector('.photo-actions button:nth-child(2)').click()
    await nextTick()
    const caption = detail.querySelector('textarea')
    const input = detail.querySelector('input[type=file]')
    const submit = detail.querySelector('form .primary')
    // 替换为可识别的照片和多行文案，第一次保存失败后复用同一份上传结果。
    const text = 'Updated moment 📷\n' + 'لحظة جميلة '.repeat(10).trim()
    caption.value = text
    caption.dispatchEvent(new Event('input', { bubbles: true }))
    const canvas = document.createElement('canvas')
    canvas.width = 91
    canvas.height = 65
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
    const files = new DataTransfer()
    files.items.add(new File([blob], 'updated.png', { type: blob.type }))
    input.files = files.files
    input.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    const uploadsBefore = uploads.size
    submit.click()
    submit.click()
    const deadline = performance.now() + 5000
    await paint()
    while (detail.getAttribute('aria-busy') === 'true' && performance.now() < deadline) await paint()
    if (editMomentRequests !== 1 || !detail.querySelector('form [role=alert]') ||
        caption.value !== text || submit.disabled || tile.getAttribute('aria-label') !== original.body)
      problems.push('own edit failure')
    submit.click()
    submit.click()
    await paint()
    while (!detail.querySelector('.moment-preview img.photo-full')?.naturalWidth && performance.now() < deadline)
      await paint()
    const image = detail.querySelector('.moment-preview img.photo-full')
    if (editMomentRequests !== 2 || uploads.size !== uploadsBefore + 1 || image?.naturalWidth !== 91 ||
        image?.naturalHeight !== 65 || !detail.querySelector('.photo-actions [aria-pressed="true"]') ||
        detail.querySelector('.detail-caption')?.textContent !== text || tile.getAttribute('aria-label') !== text ||
        data['discover?scope=saved'][0]?.body !== text)
      problems.push('edited moment sync')
    inspect('edited-own-moment')
  }
  for (const page of pages) {
    const readsBeforePage = reads.length
    if (page === 'account/wallet') {
      // 减少动态效果时切页较快，先等上一页的提示自然消失，再检查钱包是否自行弹出提示。
      const deadline = performance.now() + 3600
      while (document.querySelector('.app-toast') && performance.now() < deadline) await paint()
    }
    if (page === 'inbox?box=bottles') {
      // 混入一条他人待审记录，列表只能展示本人的待审和已公开的漂流瓶。
      const foreign = { ...data['bottles/shore'], id: 'hidden', status: 'pending' }
      data.bottles = [foreign, data['bottles/shore']]
      data['bottles?scope=mine'] = [foreign, data['bottles/own?scope=mine']]
    }
    await router.replace('/' + page)
    await nextTick()
    if (page === 'welcome' || page === 'login') {
      const motion = document.querySelector('.navigation')?.dataset.motion
      if (animated && motion !== page) problems.push(page + ' animation')
      if (!animated && motion) problems.push(page + ' reduced motion')
      if (document.querySelector('.screen:not(.nav-preview)').inert !== animated)
        problems.push(page + ' focus during transition')
    }
    await paint()
    if (page === 'profile') {
      const gallery = document.querySelector('.profile .gallery')
      const tiles = gallery?.querySelectorAll('.moment-tile button[aria-haspopup]')
      if (tiles?.length !== 2) problems.push('missing own moments')
      else {
        const before = reads.filter(path => path === 'discover?scope=mine').length
        tiles[0].click()
        await paint()
        const detail = document.querySelector('.own-moment[open]')
        const confirmation = document.querySelector('.profile .delete-moment')
        if (!detail || !confirmation) problems.push('missing own moment actions')
        else {
          inspect('my-moment')
          await checkOwnMoment(detail, tiles[0])
          const remove = detail.querySelector('.danger')
          remove.click()
          await paint()
          inspect('confirm-delete-moment')
          confirmation.querySelector('.text-button').click()
          await paint()
          if (deleteMomentRequests || !detail.open || confirmation.open) problems.push('cancel moment deletion')
          remove.click()
          const confirm = confirmation.querySelector('.primary')
          confirm.click()
          confirm.click()
          await paint()
          if (deleteMomentRequests !== 1 || !confirmation.querySelector('[role=alert]') ||
              !confirmation.open || confirm.disabled || gallery.children.length !== 2)
            problems.push('failed moment deletion')
          confirm.click()
          confirm.click()
          await paint()
          if (deleteMomentRequests !== 2 || detail.open || confirmation.open || gallery.children.length !== 1 ||
              data['discover?scope=saved'].length ||
              tiles[0].isConnected || !tiles[1].isConnected || document.querySelector('.app-toast')?.textContent !== t('Moment deleted.') ||
              reads.filter(path => path === 'discover?scope=mine').length !== before)
            problems.push('delete only selected moment')
        }
      }
    }
    if (page === '') {
      const splash = document.querySelector('main.splash')
      const carriers = [...splash.querySelectorAll('.carrier')]
      if (carriers.length !== 5 || !splash.querySelector('.splash-next:enabled')) problems.push('splash entry')
      const animations = splash.getAnimations({ subtree: true })
      if (!animated && animations.length) problems.push('splash reduced motion')
      if (animated) {
        for (const carrier of carriers) {
          const motion = carrier.getAnimations().map(item => item.animationName)
          if (!motion.includes('splash-float')) problems.push('splash carrier')
        }
        if (!animations.some(item => item.animationName === 'splash-orbit')) problems.push('splash orbit')
      }
    }
    if (page === 'welcome' || page === 'login') {
      if (document.querySelector('.screen:not(.nav-preview)').inert) problems.push(page + ' focus blocked')
      if (document.querySelector('main .language')) problems.push(page + ' language switch')
      if (document.querySelector('.nav-preview')) problems.push(page + ' residual layer')
    }
    if (page === 'login') {
      // 阅读并关闭两份协议不代表同意，登录状态也不应发生变化。
      const before = consent.value
      for (const link of document.querySelectorAll('.login .policy-link')) {
        link.click()
        await paint()
        const dialog = document.querySelector('.policy-dialog[open]')
        const close = dialog?.querySelector('button.primary')
        if (!close || close.textContent !== t('I Know')) problems.push('policy button')
        close?.click()
        await nextTick()
        if (dialog?.open || consent.value !== before || router.currentRoute.value.name !== 'login')
          problems.push('policy dismiss')
        if (dialog?.open) dialog.close()
      }
      const apple = document.querySelector('.login-actions .apple-button')
      const email = document.querySelector('.login-actions .email-button')
      const artwork = apple?.querySelector('img')
      if (!artwork || !email) problems.push('login options')
      else {
        await artwork.decode().catch(() => problems.push('apple image'))
        if (!artwork.src.endsWith('apple-continue-' + lang.value + '.png')) problems.push('apple language')
        const original = consent.value
        consent.value = false
        await nextTick()
        if (!apple.disabled || !email.disabled) problems.push('login without consent')
        consent.value = true
        await nextTick()
        if (apple.disabled || email.disabled) problems.push('login with consent')
        apple.click()
        await paint()
        const notice = document.querySelector('.login dialog[open]')
        if (!notice) problems.push('apple notice')
        inspect('apple-preview')
        notice?.close()
        consent.value = original
        await nextTick()
      }
    }
    if (page === 'email') {
      const { form, password } = await fillRegistration('reader@example.invalid')
      form.requestSubmit()
      await paint()
      if (!form.querySelector('[role=alert]') || password.value !== 'temporary-value' || form.querySelector('.primary').disabled)
        problems.push('registration failure')

      let release
      profileDelay = new Promise(resolve => { release = resolve })
      form.requestSubmit()
      form.requestSubmit()
      await paint()
      inspect('registration-loading')
      if (!document.querySelector('.auth-form .primary:disabled .spinner') ||
          document.querySelector('.setup, .auth-form [aria-label="' + t('Cancel') + '"]') ||
          registrations !== 2) problems.push('registration inline loading')
      release()
      profileDelay = null
      await paint()
      if (!form.querySelector('[role=alert]') || form.querySelector('.primary').textContent.trim() !== t('Try again'))
        problems.push('registration profile retry')
      const beforeRetry = reads.length
      form.requestSubmit()
      // 首次进入需要异步加载资料页组件，网络返回不代表路由已挂载。
      const setupDeadline = performance.now() + 5000
      while (!document.querySelector('main.setup') && performance.now() < setupDeadline) await paint()
      await paint()
      if (registrations !== 2) problems.push('registration submitted twice')
      if (reads.slice(beforeRetry).filter(key => key === 'onboarding/me').length !== 1)
        problems.push('registration profile request count')
      if (!document.querySelector('.setup .intro-art') || document.querySelector('.setup .load-state'))
        problems.push('registration setup content')
    }
    if (page === 'discover') {
      const stage = document.querySelector('.moment-stage')
      const next = document.querySelector('.next-post')
      if (!stage || !next) problems.push('missing moment')
      else {
        if (animated && (stage.querySelectorAll('.courier').length !== 5 || !next.disabled))
          problems.push('arrival')
        await settleCard(true)
        if (next.disabled || stage.querySelector('.moment').inert) problems.push('arrival locked')
        if (stage.querySelector('.author-name')?.textContent.trim() !== data['discover?scope=all'][0].displayName + ' ' + publicMoment)
          problems.push('public moment author')
        const tabBar = document.querySelector('.tab-bar')
        if (tabBar && next.getBoundingClientRect().bottom > tabBar.getBoundingClientRect().top)
          problems.push('next post covered')
        for (const button of document.querySelectorAll('.moment-actions button')) {
          const rect = button.getBoundingClientRect()
          const range = document.createRange()
          range.selectNodeContents(button)
          const content = range.getBoundingClientRect()
          const half = Math.min(rect.width / 2, rect.height * 161 / 170)
          const center = rect.left + rect.width / 2
          if (content.left < center - half + 5 || content.right > center + half - 5)
            problems.push('sticker overflow ' + button.className)
        }
        inspect('first-moment')
        const more = stage.querySelector('.moment-more')
        const button = more?.getBoundingClientRect()
        const bookmark = stage.querySelector('.bookmark').getBoundingClientRect()
        const card = stage.getBoundingClientRect()
        const rtl = document.dir === 'rtl'
        if (!button || button.width !== 44 || button.height !== 44 ||
            Math.abs(button.top - card.top - 14) > 1 ||
            Math.abs((rtl ? button.left - card.left : card.right - button.right) - 14) > 1 ||
            Math.abs((rtl ? bookmark.left - button.right : button.left - bookmark.right) - 12) > 1)
          problems.push('moment more position')
        more?.click()
        await paint()
        const menu = stage.querySelector('.moment-options[open]')
        const rows = menu?.querySelectorAll('button')
        const rect = menu?.getBoundingClientRect()
        if (!rect || rows.length !== 2 || rows[0].textContent.trim() !== t('Report moment') ||
            rows[1].textContent.trim() !== t('Cancel') || rect.width !== 185 || rect.height !== 106 ||
            Math.abs(rect.top - button.bottom - 8) > 1 ||
            Math.abs(rtl ? rect.left - button.left : rect.right - button.right) > 1)
          problems.push('moment options')
        if (menu) {
          inspect('moment-options')
          const previousReports = reportsSent
          const previousBlocks = blocksSent
          rows[0].click()
          await paint()
          if (menu.querySelector('h1')?.textContent !== t('Report moment') || !menu.querySelector('form'))
            problems.push('moment report form')
          menu.querySelector('.page-header button')?.click()
          await paint()
          const cancel = menu.querySelector('.text-button')
          if (!menu.classList.contains('moment-options') || cancel?.textContent.trim() !== t('Cancel'))
            problems.push('moment report back to menu')
          cancel?.click()
          await paint()
          if (menu.open) problems.push('moment report cancel')
          if (reportsSent !== previousReports || blocksSent !== previousBlocks) problems.push('moment report submitted on cancel')
        }
        next.click()
        await paint()
        if (next.disabled || !document.querySelector('.discover > [role=status]') ||
            stage.querySelector('.moment h1')?.textContent !== data['discover?scope=all'][0].title)
          problems.push('daily retry')
        next.click()
        next.click()
        await paint()
        if (
          animated &&
          (!stage.classList.contains('next') || !next.disabled || stage.querySelector('.couriers'))
        )
          problems.push('next animation')
        await settleCard(true)
        if (
          stage.querySelector('.moment h1')?.textContent !== data['discover?scope=all'][1].title ||
          stage.querySelectorAll('.moment').length !== 1 ||
          next.disabled
        )
          problems.push('next delivery')
        for (let i = 2; i < 8; i++) {
          next.click()
          await settleCard(true)
          if (stage.querySelector('.moment h1')?.textContent !== data['discover?scope=all'][i].title ||
              stage.querySelector('.moment-content .row small')?.textContent.trim() !== (i + 1) + ' / 8')
            problems.push('daily position ' + (i + 1))
        }
        const last = stage.querySelector('.moment')
        next.click()
        next.click()
        await paint()
        if (nextRequests !== 8 || stage.querySelector('.moment') !== last || !document.querySelector('.app-toast'))
          problems.push('daily end')
        if (document.querySelector('.moment-actions .connect')?.textContent.trim() !== t('Connect') ||
            stage.querySelector('.author-name')?.textContent.trim() !== data['discover?scope=all'][7].displayName + ' ' + publicMoment)
          problems.push('collection permissions')
        inspect('daily-limit')
      }
    }
    if (router.currentRoute.value.name === 'inbox') {
      const inbox = document.querySelector('main.inbox')
      const actions = inbox.querySelectorAll('.toolbar a, .toolbar button')
      if (actions.length !== 2 || actions[0].getAttribute('href') !== '/account/friends' ||
          actions[1].getAttribute('href') !== '/write' || inbox.querySelector('dialog'))
        problems.push(page + ' letters toolbar')
      const tabs = [...inbox.querySelectorAll('.segments button')].map(tab => tab.textContent.trim())
      if (tabs.join('|') !== [t('Inbox'), t('Travelling'), t('Bottles')].join('|'))
        problems.push(page + ' letters tabs')
    }
    if (page === 'inbox') {
      const inbox = document.querySelector('main.inbox')
      const arrived = inbox.querySelector('.mail.incoming .mail-body[href="/letter/example?box=inbox"]')
      const whisper = inbox.querySelector('.mail.incoming .mail-body[href="/letter/whisper?box=inbox"]')
      if (!arrived?.closest('.mail').querySelector('a.face-icon[href="/person/luna"]') ||
          arrived.querySelector('b')?.textContent.trim() !== letter.peerName)
        problems.push('arrived letter links')
      if (!whisper?.closest('.mail').querySelector('a.face-icon[href="/person/elliot"]') ||
          whisper.querySelector('small')?.textContent.trim() !== t('A whisper is unfolding…') ||
          !whisper.querySelector('img[src$="/wind.svg"]') || whisper.textContent.includes(data['letters/whisper'].body))
        problems.push('unfolding whisper preview')
      if (whisper) {
        whisper.click()
        await waitForContent('.letter-detail .postcard')
        await paint()
        if (document.querySelector('.letter-detail .postcard .paper')?.textContent.trim() !== data['letters/whisper'].body ||
            document.querySelector('.letter-detail .photo, .letter-detail > button.secondary'))
          problems.push('unfolding whisper content')
        await checkBack(inbox, 'whisper')
      }
    }
    if (page === 'inbox?box=travelling') {
      const inbox = document.querySelector('main.inbox')
      const outgoing = inbox.querySelector('a.mail.travelling.outgoing')
      const incoming = inbox.querySelector('.mail.travelling.incoming')
      if (!reads.includes('letters?box=travelling&journey=1') || inbox.querySelectorAll('.mail').length !== 2 ||
          !outgoing || !incoming || !(outgoing.compareDocumentPosition(incoming) & Node.DOCUMENT_POSITION_FOLLOWING))
        problems.push('travelling direction and order')
      if (outgoing?.getAttribute('href') !== '/letter/flight?box=travelling' ||
          outgoing.querySelector('b')?.textContent.trim() !== t('To {name}').replace('{name}', 'June') ||
          outgoing.querySelector('small')?.textContent.trim() !== t('Pigeon') + ' · ' + t('Pending') ||
          !outgoing.querySelector('.carrier-icon img[src$="/bird.svg"]') ||
          !outgoing.querySelector('img[src$="/chevron-right.svg"]'))
        problems.push('travelling outgoing recipient and status')
      const link = incoming?.querySelector('.mail-body[href="/letter/incoming?box=travelling"]')
      const status = link?.querySelector('small')?.textContent.trim()
      const prefix = t('Flying to you') + ' · '
      if (!incoming?.querySelector('a.face-icon[href="/person/other"]') ||
          link?.querySelector('b')?.textContent.trim() !== 'June' ||
          !status?.startsWith(prefix) || !status.slice(prefix.length).trim() ||
          !link.querySelector('img[src$="/bird.svg"]'))
        problems.push('travelling incoming sender and arrival')
      for (const row of [outgoing, link]) {
        if (!row) continue
        const id = row === outgoing ? 'flight' : 'incoming'
        const before = reads.length
        row.click()
        await waitForContent('main.letter-detail')
        await paint()
        const detail = document.querySelector('main.letter-detail')
        if (!reads.includes('letters/' + id + '?journey=1', before) || reads.includes('letters/' + id, before) ||
            router.currentRoute.value.query.box !== 'travelling')
          problems.push('travelling detail request ' + id)
        if (row === outgoing) checkOutgoingFlight(detail)
        else if (detail?.querySelector('.page-header h1')?.textContent !== t('A hello in flight') ||
                 !detail.querySelector('.journey') || detail.querySelector('.postcard, :scope > button.secondary, :scope > .row'))
          problems.push('incoming journey privacy')
        inspect('travelling-' + id)
        await checkBack(inbox, 'travelling ' + id)
      }
    }
    if (page === 'inbox?box=bottles') {
      const inbox = document.querySelector('main.inbox')
      const pending = inbox.querySelector('.pending-row')
      const card = inbox.querySelector('.bottle-shelf-card')
      if (!inbox.querySelector('.bottle-shelf-intro .icon[href="/write?carrier=bottle"]') ||
          inbox.querySelectorAll('a[href*="carrier=bottle"]').length !== 1 ||
          inbox.innerText.includes(t('Send a bottle'))) problems.push('bottle compose action')
      if (!pending || !card || !(pending.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING) ||
          pending.getAttribute('href') !== '/letter/own?box=mine' ||
          inbox.querySelectorAll('.pending-row').length !== 1 ||
          inbox.querySelector('a[href*="/letter/hidden"]')) problems.push('pending bottle visibility')
      const deadline = performance.now() + 2500
      while (card && !card.querySelector('img[src^="blob:"]') && performance.now() < deadline) await paint()
      if (inbox.querySelectorAll('.bottle-shelf-card').length !== 1 ||
          card?.getAttribute('href') !== '/letter/shore?box=bottles' ||
          !card.querySelector('img[src^="blob:"]') || !card.textContent.includes(t('Nature')) ||
          !card.textContent.includes(t('By {name}').replace('{name}', 'Moss'))) problems.push('published bottle card')
      data.bottles = [data['bottles/shore']]
      data['bottles?scope=mine'] = []
    }
    if (page === 'inbox?box=mine' && !document.querySelector('main.inbox a[href*="carrier=bottle"]'))
      problems.push('missing own bottles action')
    if (page === 'letter/shore?box=bottles') {
      const letterPage = document.querySelector('main.letter-detail')
      const detail = document.querySelector('.public-bottle')
      const author = detail?.querySelector('.bottle-author[href="/person/moss"]')
      if (!author || detail.querySelector('.bottle-action[href="/person/moss"]')?.textContent.trim() !== t('Connect') ||
          !detail.textContent.includes(data['bottles/shore'].body)) problems.push('public bottle author and body')
      detail?.querySelector('.bottle-photo')?.click()
      await paint()
      const preview = document.querySelector('dialog.photo-preview[open]')
      if (!preview) problems.push('public bottle photo preview')
      else {
        const deadline = performance.now() + 2500
        while (!preview.querySelector('img[src^="blob:"]') && performance.now() < deadline) await paint()
        if (!preview.querySelector('img[src^="blob:"]')) problems.push('public bottle photo missing')
        inspect('public-bottle-photo')
        preview.querySelector('.page-header button[data-page-back], .icon[aria-label]')?.click()
        await paint()
        if (preview.open || router.currentRoute.value.path !== '/letter/shore') problems.push('public bottle photo back')
      }
      if (author && !preview?.open) {
        author.click()
        await paint()
        if (!document.querySelector('.person .request-incoming')) problems.push('public bottle author profile')
        await checkBack(letterPage, 'public bottle author')
      }
    } else if (page.startsWith('letter/')) {
      const detail = document.querySelector('main.letter-detail')
      if (!detail?.querySelector('.postcard .paper')?.textContent.trim()) problems.push(page + ' missing text')
      if (detail?.querySelector(':scope > .row .text-button')) problems.push(page + ' unexpected text tools')
      if (page === 'letter/sent?box=sent' && !detail?.querySelector(':scope > .row button.secondary'))
        problems.push('sent letter save')
      if (page === 'letter/sent?box=sent' && detail?.querySelector(':scope > button.secondary')?.textContent.trim() !== t('Recall'))
        problems.push('sent letter recall')
      if (page === 'letter/own?box=mine') {
        if (detail?.querySelector(':scope > button.secondary')?.textContent.trim() !== t('Cancel journey') ||
            detail?.querySelector('.review-window')?.textContent.trim() !== t('Within 24 hours after review') ||
            !detail?.querySelector('.postcard.turned') || !detail?.textContent.includes(t('Your public bottle')))
          problems.push('pending bottle detail')
      }
    }
    if (page === 'letter/example') {
      const rows = document.querySelectorAll('.letter-detail > .row')
      // 按当前笔友关系核对原有的回复或资料入口，底部不应出现额外按钮。
      const canReply = data['users/me/friends'].some(friend => friend.id === letter.senderId)
      const expectedLink = canReply ? '/write?to=' + letter.senderId : '/person/' + letter.senderId
      if (rows.length !== 1 || rows[0].children.length !== 2 ||
          !rows[0].querySelector('button.secondary') || rows[0].querySelector('a.primary')?.getAttribute('href') !== expectedLink)
        problems.push('received postcard actions')
    }
    if (page === 'letter/flight') checkOutgoingFlight(document.querySelector('.letter-detail'))
    if (page === 'account/friends') {
      const contacts = document.querySelector('main.account')
      const tabs = contacts.querySelectorAll('.segments button[aria-pressed]')
      if (tabs.length !== 3 || tabs[0].getAttribute('aria-pressed') !== 'true' ||
          tabs[1].querySelector('.request-count')?.textContent !== '1' ||
          contacts.querySelectorAll('.request-count').length !== 1 ||
          !contacts.querySelector('a.list-row.pal[href="/person/other"]') ||
          contacts.querySelector('.pal button, .request')) problems.push('pen pals or request count')
      tabs[2]?.click()
      await paint()
      inspect('connections-sent')
      const sent = contacts.querySelector('a.list-row.request[href="/person/elliot"]')
      const expired = contacts.querySelector('a.list-row.request[href="/person/cleo"]')
      if (contacts.querySelectorAll('.list-row.request').length !== 2 ||
          !sent?.textContent.includes('What are you reading?') ||
          !expired?.textContent.includes(t('Expired')) || contacts.querySelector('.request button'))
        problems.push('sent request status or duplicates')
      if (expired) {
        expired.click()
        await paint()
        if (document.querySelector('.person .pending-note')?.textContent.trim() !== t('This request expired after 7 days.') ||
            !document.querySelector('.person > button.primary') || document.querySelector('.request-pending'))
          problems.push('expired request profile')
        await checkBack(contacts, 'expired request')
      }
      if (sent) {
        sent.click()
        await paint()
        const cancel = document.querySelector('.person .request-pending .secondary')
        if (!cancel) problems.push('pending request profile')
        cancel?.click()
        await paint()
        if (document.querySelector('.person .pending-note')?.textContent.trim() !== t('Please wait 24 hours before requesting again.') ||
            document.querySelector('.person > button.primary')) problems.push('withdrawn request cooldown')
        await checkBack(contacts, 'cancelled request')
        if (tabs[2].getAttribute('aria-pressed') !== 'true' || contacts.querySelector('a[href="/person/elliot"]') ||
            !contacts.contains(expired)) problems.push('cancelled request or older duplicate still visible')
      }
      tabs[1]?.click()
      await paint()
      inspect('connections-requests')
      const incoming = contacts.querySelector('a.list-row.request[href="/person/moss"]')
      if (contacts.querySelectorAll('.list-row.request').length !== 1 || !incoming || contacts.querySelector('.request button'))
        problems.push('incoming request status or actions')
      if (incoming) {
        incoming.click()
        await paint()
        inspect('connections-incoming')
        const request = document.querySelector('.person .request-incoming')
        const message = data['users/me/requests'].find(item => item.id === 'received').message
        if (request?.querySelector('.introduction p')?.textContent !== message ||
            request.querySelector('.secondary')?.textContent !== t('Decline') ||
            request.querySelector('.primary')?.textContent !== t('Accept')) problems.push('incoming introduction')
        request?.querySelector('.primary')?.click()
        await paint()
        if (!document.querySelector('.person a[href="/write?to=moss"]')) problems.push('accept did not unlock writing')
        await checkBack(contacts, 'accepted request')
        if (tabs[1].getAttribute('aria-pressed') !== 'true' || contacts.querySelector('.request-count, .request') ||
            !contacts.querySelector('.contacts-empty')) problems.push('accepted request still visible')
        tabs[0].click()
        await paint()
        if (!contacts.querySelector('a.list-row.pal[href="/person/moss"]')) problems.push('accepted pen pal missing')
      }
    }
    if (page.startsWith('room/') && page !== 'room/watch') {
      const id = page.slice(5)
      const room = data['live/' + id + '/sync']
      const deadline = performance.now() + 4000
      while (performance.now() < deadline &&
             (!document.querySelector('.room-cover img')?.naturalWidth || !document.querySelector('.room-lines article')))
        await paint()
      const cover = document.querySelector('.room-cover img')
      if (!cover?.naturalWidth || cover.alt !== room.title || room.coverId === room.avatarId ||
          !reads.some(key => key.startsWith('media/' + room.coverId + '/content')) ||
          document.querySelector('.community video')?.getClientRects().length ||
          document.querySelector('.stream-wait, .stream-audio'))
        problems.push('room cover ' + id)
      if (document.querySelector('.room-name small')?.textContent !== offlineStatus ||
          !document.querySelector('.room-lines article') || !document.querySelector('.room-input input:enabled'))
        problems.push('offline chat ' + id)
      if (document.querySelector('.room-composer')?.getBoundingClientRect().bottom > innerHeight)
        problems.push('composer ' + id)
      checkViews(firstRoomViews[id], id)
    }
    if (page === 'room/theo') {
      // 利用历史回放期间的真实心跳核对房主上线、离线。在线人数变化不应改变累计观看数。
      const deadline = performance.now() + 10000
      const room = data['live/theo/sync']
      for (const online of [true, false]) {
        const start = theoHeartbeats.length
        room.hostOnline = online
        room.memberCount = online ? 2 : 1
        const expectedStatus = online ? chatStatus : offlineStatus
        // 请求抵达模拟接口与页面消费响应分两步完成。
        while ((theoHeartbeats.length === start || document.querySelector('.room-name small')?.textContent !== expectedStatus)
          && performance.now() < deadline) await paint()
        if (theoHeartbeats.length === start || document.querySelector('.room-name small')?.textContent !== expectedStatus)
          problems.push('room heartbeat ' + expectedStatus)
        checkViews(firstRoomViews.theo, expectedStatus)
      }
      const first = theoHeartbeats[0]
      if (!first?.viewId || !first.visitId || theoHeartbeats.some(beat => beat.viewId !== first.viewId || beat.visitId !== first.visitId))
        problems.push('room heartbeat identity')
      const expected = rooms.find((room) => room.host === 'Theo').messages
      while (
        document.querySelectorAll('.room-lines article').length < expected.length &&
        performance.now() < deadline
      )
        await paint()
      const lines = [...document.querySelectorAll('.room-lines article button span')].map(
        (item) => item.textContent
      )
      if (lines.length !== expected.length || expected.some(([, body], index) => lines[index] !== body))
        problems.push('room history order')
      const input = document.querySelector('.room-input input')
      if (input) {
        input.value = 'Hello Theo!'
        input.dispatchEvent(new Event('input', { bubbles: true }))
        await nextTick()
        document.querySelector('.room-input button')?.click()
        await paint()
        if (input.value || document.querySelector('.room-lines article.mine:last-child button span')?.textContent !== 'Hello Theo!')
          problems.push('offline room send')
      }
    }
    if (page === 'room/watch') {
      checkViews(123456, 'video viewer')
      const video = document.querySelector('.video-room > video')
      if (!video || document.querySelector('.broadcast-actions, .room-cover') || !document.querySelector('.stream-wait')) {
        problems.push('viewer connecting')
      } else if (HTMLCanvasElement.prototype.captureStream) {
        const source = await previewStream('theo')
        video.srcObject = source
        await video.play()
        await paint()
        const frame = video.getBoundingClientRect()
        if (Math.abs(frame.top) > 1 || frame.bottom < innerHeight - 1 || !video.muted ||
            document.querySelector('.room-cover') || document.querySelector('.room-name small')?.textContent !== t('Live'))
          problems.push('viewer video frame')
        const sound = document.querySelector('.stream-audio')
        // 隔离框架中的脚本点击不一定有播放声音的权限。记录系统拒绝并验证静音回退。
        const play = video.play.bind(video)
        let denied = false
        video.play = async () => {
          try {
            return await play()
          } catch (error) {
            denied = error.name === 'NotAllowedError'
            throw error
          }
        }
        sound.click()
        if (video.muted) problems.push('viewer unmute click')
        await paint()
        if (denied) {
          if (!video.muted || video.paused) problems.push('viewer muted fallback')
        } else {
          if (video.muted) problems.push('viewer unmute')
          sound.click()
          await nextTick()
          if (!video.muted) problems.push('viewer mute')
        }
        delete video.play
        const stage = document.querySelector('.viewer-stage')
        const composer = document.querySelector('.room-composer')
        if (!stage || stage.clientHeight < 44 || composer.getBoundingClientRect().bottom > innerHeight)
          problems.push('viewer controls')
        stage?.click()
        await nextTick()
        if (composer.offsetHeight || !document.querySelector('.room-head .glass')) problems.push('viewer hide')
        stage?.click()
        await nextTick()
        if (!composer.offsetHeight || document.querySelector('.broadcast-actions')) problems.push('viewer restore')

        // 主播异常离开，房间仍开放。下一次心跳后退回原封面和聊天，保留本次进入次数。
        const room = data['live/watch/sync']
        const audience = { members: room.members, memberCount: room.memberCount }
        const offlineUntil = new Date(Date.now() + 60000).toISOString()
        Object.assign(room, { videoLive: false, hostOnline: 0, offlineUntil, members: [initial], memberCount: 1 })
        const deadline = performance.now() + 5500
        while (!document.querySelector('.room-cover img')?.naturalWidth && performance.now() < deadline)
          await paint()
        if (document.querySelector('.video-room, .stream-audio, .stream-wait') || video.getClientRects().length ||
            video.srcObject || !video.isConnected ||
            document.querySelector('.room-name small')?.textContent !== offlineStatus ||
            !document.querySelector('.room-cover img')?.naturalWidth || !document.querySelector('.room-input input:enabled') ||
            !document.querySelector('.room-lines article'))
          problems.push('viewer fallback to offline cover')
        checkViews(123456, 'viewer after broadcast')
        inspect('viewer-offline')
        // 主播在期限内恢复时，原视频节点应能接收画面，聊天记录和浏览次数不变。
        Object.assign(room, audience, { videoLive: true, hostOnline: 1, offlineUntil: null })
        await waitForContent('.video-room .stream-wait')
        if (document.querySelector('.video-room > video') !== video) {
          problems.push('viewer lost video on resume')
        } else {
          video.srcObject = source
          await video.play()
          await paint()
          if (!video.getClientRects().length || document.querySelector('.room-cover, .stream-wait') ||
              !document.querySelector('.stream-audio:enabled') || !document.querySelector('.room-lines article') ||
              document.querySelector('.room-name small')?.textContent !== t('Live'))
            problems.push('viewer resume broadcast')
          checkViews(123456, 'viewer resumed')
          inspect('viewer-resumed')
        }
      }
    }
    inspect(page || 'splash')
    if (page === 'post') {
      const form = document.querySelector('form.post')
      if (!form || form.querySelector('details, .chips, input[type=checkbox]') ||
          reads.includes('onboarding/config', readsBeforePage)) problems.push('unexpected post interests')
    }
    if (page === 'account/edit') {
      const cards = document.querySelectorAll('.edit-profile fieldset')
      if (cards.length !== 3 || !cards[2].querySelector('.chips input') ||
          cards[1].querySelectorAll('input').length !== 4 || cards[2].querySelectorAll('textarea').length !== 2)
        problems.push('edit profile cards')
      const school = cards[1]?.querySelector('button[aria-pressed]')
      if (school) {
        const before = school.getAttribute('aria-pressed')
        school.click()
        await nextTick()
        if (school.getAttribute('aria-pressed') === before) problems.push('school visibility')
        school.click()
        await nextTick()
      } else problems.push('school toggle missing')
    }
    if (page === 'account/settings') {
      const settings = document.querySelector('main.account')
      if (settings?.querySelector('a[href^="mailto:"], .support') || settings?.textContent.includes(t('Contact support')))
        problems.push('settings support link')
      const rows = [...settings.querySelectorAll(':scope > .list-row')]
      const expected = ['Your reports', 'Blocked people', 'Community guidelines', 'Privacy policy',
        'Terms of service', 'Sign out', 'Delete account']
      if (rows.length !== expected.length || rows.some((row, i) => row.textContent.trim() !== t(expected[i])))
        problems.push('settings menu')
      const select = settings.querySelector('select')
      const original = lang.value
      if (!select || select.value !== original || select.options.length !== 2) problems.push('settings languages')
      else {
        for (const code of [original === 'en' ? 'ar' : 'en', original]) {
          select.value = code
          select.dispatchEvent(new Event('change', { bubbles: true }))
          await nextTick()
          if (document.documentElement.dir !== (code === 'ar' ? 'rtl' : 'ltr') ||
              lang.value !== code || localStorage.getItem('doemet.appLanguage') !== code ||
              settings.querySelector('h1').textContent !== t('Settings & account')) problems.push('switch language')
          inspect('settings-' + code)
        }
      }
      if (!settings?.querySelector('a[href$="/account/delete"]')) problems.push('missing delete account')
    }
    if (page === 'account/delete') {
      const password = document.querySelector('main.account input[type="password"]')
      const request = document.querySelector('main.account button.danger')
      if (!password || !request || !request.disabled) problems.push('deletion password required')
      if (password && request) {
        password.value = 'check-confirmation'
        password.dispatchEvent(new Event('input', { bubbles: true }))
        await nextTick()
        if (request.disabled) problems.push('deletion unavailable')
        request.click()
        const dialog = document.querySelector('main.account dialog[open]')
        if (!dialog) problems.push('deletion confirmation')
        dialog?.querySelector('.text-button')?.click()
        if (dialog?.open) problems.push('deletion cancel')
      }
    }
    if (page === 'account/blocked' && !document.querySelector('.list-row .pill'))
      problems.push('blocked user missing')
    if (page === 'account/reports') {
      const report = data.reports[0]
      const row = document.querySelector('main.account .list-row')
      if (!row?.textContent.includes(t(report.reason) + ' · ' + t('Pending')) ||
          row.querySelector('small')?.textContent !== dateTime(report.createdAt))
        problems.push('report reason, status or date missing')
      if (row?.textContent.includes(report.id)) problems.push('visible report ID')
    }
    if (page === 'live') {
      const cards = document.querySelectorAll('.live-covers > a')
      const hosts = [...cards].map(card => card.querySelector('.live-caption')?.textContent.trim()).sort()
      if (hosts.join('|') !== 'River|Sofia|Theo' || document.querySelector('.empty-live, .paused-live'))
        problems.push('room list')
      if (cards.length >= 2) {
        // s250 中首张卡片与页头对齐，后续卡片从屏幕边缘露出。
        const first = cards[0].getBoundingClientRect()
        const second = cards[1].getBoundingClientRect()
        const gutter = innerWidth <= 360 ? 20 : 24
        const start = lang.value === 'ar' ? innerWidth - first.right : first.left
        const gap = Math.abs(second.left - first.left) - first.width
        if (
          start !== gutter ||
          first.width !== innerWidth - 2 * gutter - (innerWidth <= 360 ? 14 : 18) ||
          gap !== 12
        )
          problems.push('live carousel geometry')
        const caption = cards[0].querySelector('.live-caption')
        if (caption?.textContent.trim() !== rooms[0].host || caption.offsetHeight !== 83)
          problems.push('live poster content')
        for (const card of cards) {
          const status = card.querySelector('.live-status')
          const badge = status?.getBoundingClientRect()
          const cover = card.getBoundingClientRect()
          if (
            status?.textContent !== offlineStatus ||
            !card.getAttribute('aria-description')?.startsWith(offlineStatus + ' · ') ||
            badge.left - cover.left !== 14 ||
            badge.top - cover.top !== 14
          )
            problems.push('live badge')
        }
        const plaza = document.querySelector('.plaza').getBoundingClientRect()
        if (
          plaza.top - first.bottom !== 20 ||
          plaza.height !== 112 ||
          document.querySelector('.tab-bar').getBoundingClientRect().top - plaza.bottom !== 16
        )
          problems.push('live plaza spacing')
        const thumbnail = document.querySelector('.plaza-art')
        const canvas = thumbnail.querySelector('canvas')
        if (animated !== (getComputedStyle(canvas).display !== 'none')) problems.push('live fire motion')
        const pixels = () => canvas.getContext('2d').getImageData(153, 205, 86, 100).data
        const before = pixels()
        const startReads = reads.length
        // 直接观察一轮真实滚动，不替换计时器。方向和卡片间距都由页面决定。
        const deadline = performance.now() + (animated ? 6800 : 4700)
        while (performance.now() < deadline) {
          await paint()
          const rect = cards[1].getBoundingClientRect()
          if (Math.abs(rect.left + rect.width / 2 - innerWidth / 2) < 1) break
        }
        const after = pixels()
        const changed = before.some((value, index) => value !== after[index])
        if (changed !== animated) problems.push('live fire frame')
        const visible = cards[animated ? 1 : 0].getBoundingClientRect()
        const expectedLeft = animated ? (innerWidth - first.width) / 2 : first.left
        if (Math.abs(visible.left - expectedLeft) > 1) problems.push('live autoplay')
        // 移动到第二张只允许预取第三张封面，不能重复取已有封面或刷新房间列表。
        const extra = reads.slice(startReads)
        const third = data.live[2]
        const nextCover = 'media/' + (third?.coverId || third?.avatarId) + '/content?size=card'
        if (extra.length > 1 || extra.some(path => path !== nextCover))
          problems.push('live autoplay requested data')
      }
    }
    if (page === 'host') {
      let picker = document.querySelector('.cover-picker')
      const cover = picker.getBoundingClientRect()
      const art = picker.querySelector('.cover-art')
      const icon = art?.querySelector('img')
      if (icon) await icon.decode().catch(() => problems.push('go live add cover icon'))
      const artBox = art?.getBoundingClientRect()
      const input = document.getElementById('live-title')
      const field = input.getBoundingClientRect()
      const start = document.querySelector('.room-form .primary')
      const action = start.getBoundingClientRect()
      const header = document.querySelector('.page-header').getBoundingClientRect()
      const gutter = innerWidth <= 360 ? 20 : 24
      if (
        cover.left !== gutter ||
        cover.width !== innerWidth - 2 * gutter ||
        cover.top - header.bottom !== 16 ||
        art?.offsetWidth !== 76 || art.offsetHeight !== 76 ||
        Math.abs(artBox.width - 85.84) > 1 || Math.abs(artBox.height - 85.84) > 1 ||
        Math.abs(artBox.left - cover.left - (cover.width - artBox.width) / 2) > 1 ||
        Math.abs(artBox.top - cover.top - (cover.height - artBox.height) / 2 + 40) > 1 ||
        icon?.offsetWidth !== 36 || icon.offsetHeight !== 36 || !icon.naturalWidth ||
        // WKWebView 在单倍率屏幕上会把 19.5 的标签行高对齐至整数像素。
        Math.abs(field.top - cover.bottom - 47.5) > 0.5 ||
        field.height !== 52 ||
        action.top - field.bottom !== 20 ||
        action.height !== 56 ||
        innerHeight - action.bottom !== 24
      )
        problems.push('go live geometry')
      if (
        start.disabled ||
        start.textContent.trim() !== t('Check camera & mic') ||
        input.placeholder !== t('Share a little of your world…') ||
        getComputedStyle(input).direction !== document.documentElement.dir ||
        document.querySelector('.room-modes, .room-source, .camera-check') ||
        picker.querySelector('strong')?.textContent !== t('Add cover') ||
        picker.querySelector('.cover-hint')?.textContent !== t('Or use a camera frame')
      )
        problems.push('go live controls')
      const file = document.querySelector('.room-form input[type=file][data-purpose=cover]')
      const uploadsBefore = uploads.size
      let pickerClicks = 0
      file.addEventListener('click', event => {
        event.preventDefault()
        pickerClicks++
      })
      // 只在隔离页面用画布模拟授权结果，任何校验失败都不能访问真实摄像头。
      const requests = []
      let grant
      let deny
      let privateStream
      let stream
      let resumedStream
      let replacement
      let recovered
      let audio
      const Peer = window.RTCPeerConnection
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          async getUserMedia(options) {
            requests.push(options)
            return new Promise((resolve, reject) => {
              grant = resolve
              deny = reject
            })
          }
        }
      })
      try {
        start.click()
        await nextTick()
        if (document.querySelector('.room-form [role=alert]')?.textContent !== t('Add a live title.') ||
            document.activeElement !== input) problems.push('go live title required')
        input.value = initial.displayName
        input.dispatchEvent(new Event('input', { bubbles: true }))
        await nextTick()
        picker.click()
        file.dispatchEvent(new Event('cancel'))
        await paint()
        if (pickerClicks !== 1 || file.multiple || input.value !== initial.displayName ||
            !picker.querySelector('.cover-art') || requests.length || videoStarts || uploads.size !== uploadsBefore)
          problems.push('go live cancel')
        if (HTMLCanvasElement.prototype.captureStream) {
          // 未选图时相机首帧可直接作为封面。即使快速双击或按下键盘完成键，也不能提前开播。
          privateStream = await previewStream('river', true)
          start.click()
          start.click()
          await paint()
          grant?.(privateStream)
          await waitForContent('.retake-cover:enabled')
          const video = document.querySelector('video.camera-preview')
          const thumbnail = document.querySelector('.change-cover .cover-thumbnail')
          const firstFrame = thumbnail?.src
          if (thumbnail) await thumbnail.decode().catch(() => problems.push('go live camera frame decode'))
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
          start.dispatchEvent(new MouseEvent('click', { detail: 2, bubbles: true }))
          await paint()
          if (!firstFrame || !thumbnail.naturalWidth || video?.srcObject !== privateStream || !video.muted ||
              video.paused || !video.videoWidth || privateStream.getTracks().some(track => track.readyState !== 'live') ||
              document.querySelector('.private-badge')?.textContent.trim() !== t('Only you') ||
              document.querySelector('.change-cover')?.textContent.trim() !== t('Camera frame') ||
              start.textContent.trim() !== t('Start live') || start.disabled || requests.length !== 1 ||
              uploads.size !== uploadsBefore || videoStarts)
            problems.push('go live private camera frame')
          inspect('go-live-private')
          document.querySelector('.retake-cover')?.click()
          await nextTick()
          await waitForContent('.retake-cover:enabled')
          const newFrame = thumbnail?.src
          if (!newFrame || newFrame === firstFrame || uploads.size !== uploadsBefore || videoStarts)
            problems.push('go live retake')
          const microphone = privateStream.getAudioTracks()[0]
          microphone.stop()
          microphone.dispatchEvent(new Event('ended'))
          await paint()
          picker = document.querySelector('.cover-picker')
          if (privateStream.active || input.value !== initial.displayName ||
              picker?.querySelector('.cover-preview')?.src !== newFrame || !document.querySelector('.room-form [role=alert]') ||
              start.textContent.trim() !== t('Check camera & mic') || start.disabled || uploads.size !== uploadsBefore || videoStarts)
            problems.push('go live interrupted preview')
        }
        picker.click()
        await chooseLiveCover('theo')
        const previousCover = picker.querySelector('.cover-preview')?.src
        if (!previousCover || picker.querySelector('.cover-action')?.textContent !== t('Change cover') ||
            document.querySelector('.room-form [role=alert]')) problems.push('go live cover selection')
        picker.click()
        await chooseLiveCover('river')
        await paint()
        const preview = picker.querySelector('.cover-preview')
        if (pickerClicks !== 3 || !preview?.src || preview.src === previousCover || picker.querySelector('video') ||
            uploads.size !== uploadsBefore || requests.length !== (privateStream ? 1 : 0) || videoStarts)
          problems.push('go live cover preview')
        inspect('go-live-cover')
        if (window.HTMLCanvasElement.prototype.captureStream) {
          // 观众管理只验证隔离信令，不开放网络候选地址或向外连接。
          window.RTCPeerConnection = function () {
            return new Peer({ iceServers: [], iceTransportPolicy: 'relay' })
          }
          start.click()
          await nextTick()
          deny?.(new Error('相机权限被拒绝'))
          await paint()
          if (!document.querySelector('.room-form [role=alert]') || input.value !== initial.displayName ||
              !picker.contains(preview) || start.disabled || !requests[1]?.video || !requests[1]?.audio ||
              uploads.size !== uploadsBefore || videoStarts)
            problems.push('go live permission')
          // 取消后才返回的授权只能释放本次轨道，不能继续上传或创建房间。
          const canvas = document.createElement('canvas')
          const cancelled = canvas.captureStream()
          start.click()
          start.click()
          await paint()
          if (requests.length !== 3 || !start.disabled || start.getAttribute('aria-busy') !== 'true' ||
              !start.querySelector('.spinner') || !picker.disabled || !input.readOnly || videoStarts)
            problems.push('go live busy')
          document.querySelector('.room-form .text-button')?.click()
          grant?.(cancelled)
          await paint()
          if (cancelled.active || start.disabled || videoStarts || uploads.size !== uploadsBefore)
            problems.push('go live cancelled permission')
          for (const track of cancelled.getTracks()) track.stop()
          stream = await previewStream('river', true)
          const microphone = stream.getAudioTracks()[0]
          start.click()
          start.click()
          await paint()
          grant?.(stream)
          await waitForContent('.change-cover:enabled')
          const change = document.querySelector('.change-cover')
          const coverPhoto = change?.querySelector('.cover-thumbnail')
          if (!change || change.textContent.trim() !== t('Change cover') || coverPhoto?.src !== preview.src ||
              document.querySelector('video.camera-preview')?.srcObject !== stream ||
              uploads.size !== uploadsBefore || videoStarts)
            problems.push('go live private album cover')
          change?.click()
          await chooseLiveCover('theo')
          if (pickerClicks !== 4 || coverPhoto?.src === preview.src) problems.push('go live change cover')
          document.querySelector('.retake-cover')?.click()
          await nextTick()
          await waitForContent('.retake-cover:enabled')
          if (change?.textContent.trim() !== t('Camera frame')) problems.push('go live replace album with frame')
          change?.click()
          await chooseLiveCover('river')
          if (pickerClicks !== 5 || change?.textContent.trim() !== t('Change cover') ||
              uploads.size !== uploadsBefore || videoStarts || requests.length !== 4)
            problems.push('go live replace frame with album')
          inspect('go-live-ready')
          start.click()
          start.click()
          const deadline = performance.now() + 5500
          while (!document.querySelector('.broadcast-actions') && performance.now() < deadline) await paint()
          const room = data.live.find(item => item.hostId === initial.id)
          if (
            videoStarts !== 1 || requests.length !== 4 || uploads.size !== uploadsBefore + 1 ||
            !room?.videoLive || room.title !== initial.displayName || uploads.get(room.coverId)?.name !== 'river.webp' ||
            document.querySelector('.broadcasting.video-room > video')?.srcObject !== stream ||
            document.querySelector('.room-cover, .room-form, .room-source') ||
            !stream.active
          )
            problems.push('go live broadcast')
          const leave = document.querySelector('.broadcast-header .end-live')
          const sound = document.querySelector('.broadcast-actions .stream-audio')
          const camera = document.querySelector('.broadcast-actions .switch-camera')
          const pause = document.querySelector('.broadcast-actions .pause-live')
          if (!leave || !sound || !camera || !pause || pause.getBoundingClientRect().bottom > innerHeight)
            problems.push('broadcast controls')
          inspect('broadcast-started')
          if (room) await checkBroadcastViewers(room)
          sound?.click()
          await nextTick()
          if (microphone.enabled) problems.push('broadcast mute')

          // 模拟 iOS 换镜头时先结束上一路视频。直到切换成功或恢复原方向，房间和静音状态都应保留。
          const beforeSwitch = requests.length
          const originalVisit = hostVisit
          function checkCameraState(track, label) {
            const outbound = document.querySelector('.broadcasting video')?.srcObject
            if (outbound?.getVideoTracks()[0] !== track || track.readyState !== 'live' ||
                outbound.getAudioTracks()[0] !== microphone || microphone.readyState !== 'live' || microphone.enabled ||
                router.currentRoute.value.path !== '/host' || hostVisit !== originalVisit || !room?.videoLive || videoEnds)
              problems.push(label)
          }
          const oldCamera = stream.getVideoTracks()[0]
          // 空画布在部分浏览器中始终静默，不能代表切换后正常出图的摄像头。
          replacement = await previewStream('theo')
          const newCamera = replacement.getVideoTracks()[0]
          camera?.click()
          await paint()
          oldCamera.stop()
          oldCamera.dispatchEvent(new Event('ended'))
          await paint()
          if (requests.length !== beforeSwitch + 1 || !document.querySelector('.broadcasting') ||
              microphone.enabled || microphone.readyState !== 'live' || !room?.videoLive || videoEnds)
            problems.push('broadcast switching interrupted')
          grant?.(replacement)
          await paint()
          checkCameraState(newCamera, 'broadcast switch camera')

          // 切回前摄失败但后摄仍可用时，不能额外请求设备或结束直播。
          camera?.click()
          await paint()
          deny?.(new Error('前置摄像头不可用'))
          await paint()
          if (requests.length !== beforeSwitch + 2) problems.push('broadcast redundant camera request')
          checkCameraState(newCamera, 'broadcast keep active camera')

          // 后摄已被系统关闭时，前摄失败后应单独恢复后摄，不能再次申请麦克风。
          camera?.click()
          await paint()
          newCamera.stop()
          newCamera.dispatchEvent(new Event('ended'))
          deny?.(new Error('前置摄像头被占用'))
          await paint()
          recovered = await previewStream('river')
          const recoveredCamera = recovered.getVideoTracks()[0]
          grant?.(recovered)
          await paint()
          const switchRequests = requests.slice(beforeSwitch)
          const directions = switchRequests.map(options => options.video?.facingMode?.exact)
          if (directions.join(',') !== 'environment,user,user,environment' ||
              switchRequests.some(options => options.audio !== false))
            problems.push('broadcast camera recovery directions')
          checkCameraState(recoveredCamera, 'broadcast recover original camera')
          if (sound?.isConnected) sound.click()
          await nextTick()
          if (!microphone.enabled) problems.push('broadcast unmute')
          leave?.click()
          await paint()
          const dialog = document.querySelector('dialog.end-confirm[open]')
          if (dialog?.querySelector('.primary')?.textContent.trim() !== t('End live') ||
              dialog.querySelector('h2')?.textContent.trim() !== t('End this live?') ||
              dialog.querySelector('.text-button')?.textContent.trim() !== t('Cancel'))
            problems.push('broadcast confirmation')
          inspect('broadcast-end-confirm')
          dialog?.querySelector('.text-button')?.click()
          await paint()
          if (videoEnds || !stream.active || document.querySelector('dialog[open]'))
            problems.push('broadcast cancel end')

          const previousVisit = hostVisit
          pause?.click()
          await waitForContent('.live .paused-live')
          await paint()
          const paused = document.querySelector('.paused-live')
          if (stream.active || replacement.active || recovered.active || videoEnds || room?.videoLive ||
              Date.parse(room?.offlineUntil) - Date.parse(room?.serverNow) !== 60000 ||
              router.currentRoute.value.path !== '/live' || !paused?.querySelector('.resume-live') ||
              paused.querySelector('.end-live')?.textContent.trim() !== t('End live') ||
              paused.querySelector('h2')?.textContent.trim() !== room.title ||
              paused.querySelector('small')?.textContent.trim() !== offlineStatus ||
              !paused.querySelector('b')?.textContent.includes(':') || document.querySelector('.empty-live'))
            problems.push('broadcast pause')
          inspect('broadcast-paused')
          resumedStream = canvas.captureStream()
          audio = new AudioContext()
          resumedStream.addTrack(audio.createMediaStreamDestination().stream.getAudioTracks()[0])
          paused?.querySelector('.resume-live')?.click()
          await paint()
          grant?.(resumedStream)
          await waitForContent('.broadcast-header .end-live')
          await paint()
          const route = router.currentRoute.value
          if (route.path !== '/host' || route.query.resume !== room?.id || !previousVisit ||
              hostVisit === previousVisit || resumedVisit !== hostVisit || !room?.videoLive || room.offlineUntil ||
              uploads.size !== uploadsBefore + 1 || videoStarts !== 1 ||
              document.querySelector('.broadcasting video')?.srcObject !== resumedStream || !resumedStream.active)
            problems.push('broadcast resume original room')
          inspect('broadcast-resumed')
          document.querySelector('.broadcast-header .end-live')?.click()
          await paint()
          const confirm = document.querySelector('dialog.end-confirm[open] .primary')
          confirm?.click()
          confirm?.click()
          await paint()
          if (stream.active || resumedStream.active || videoEnds !== 1 || router.currentRoute.value.path !== '/live' ||
              data.live.includes(room) || document.querySelector('.broadcasting, .paused-live, .empty-live') ||
              document.querySelectorAll('.live-covers > a').length !== 3)
            problems.push('go live cleanup')
        }
      } finally {
        delete navigator.mediaDevices
        window.RTCPeerConnection = Peer
        for (const source of [privateStream, stream, replacement, recovered, resumedStream]) {
          if (source) for (const track of source.getTracks()) track.stop()
        }
        await audio?.close()
      }
      // 模拟暂离后最后两秒才重新打开列表。倒计时到零应重新核对服务端，确实没有房间才展示空态。
      const presets = data.live
      await router.replace('/inbox')
      await paint()
      data.live = [{
        id: 'expiring', hostId: initial.id, title: 'Winter', coverId: 'live-theo',
        hostOnline: false, videoLive: false, offlineUntil: new Date(Date.now() + 1800).toISOString()
      }]
      try {
        await router.replace('/live')
        await paint()
        if (!document.querySelector('.paused-live') || document.querySelector('.empty-live'))
          problems.push('broadcast countdown')
        await waitForContent('.empty-live')
        const empty = document.querySelector('.empty-live')
        if (data.live.length || document.querySelector('.live-covers, .paused-live') ||
            empty?.querySelector('h2')?.textContent.trim() !== t('No one’s live yet') ||
            empty.querySelector('a.primary[href="/host"]')?.textContent.trim() !== t('Go live') ||
            !document.querySelector('.plaza[href="/world"]'))
          problems.push('live empty actions')
        inspect('live-empty')
      } finally {
        data.live = presets
      }
    }
    if (page === 'world') {
      const art = document.querySelector('.plaza-camp')
      const scene = document.querySelector('.plaza-scene')
      const rect = art.getBoundingClientRect()
      const bubbles = [...scene.querySelectorAll('.bubble')]
      const canvas = art.querySelector('canvas')
      if (animated !== (getComputedStyle(canvas).display !== 'none')) problems.push('campfire motion')
      // 只采样火焰区域，确保气泡暂停时火仍在燃烧。
      const pixels = () => canvas.getContext('2d').getImageData(330, 438, 140, 132).data
      const beforePause = pixels()
      if (Math.abs(rect.height - rect.width * 1.5) > 1 || rect.width !== scene.clientWidth ||
          rect.top + rect.height * 0.76 > scene.getBoundingClientRect().bottom) problems.push('campfire crop')
      if (bubbles.length !== Math.min(12, data['plaza?room=world'].length) ||
          bubbles.some(bubble => bubble.offsetWidth > innerWidth * 0.81 ||
            bubble.getBoundingClientRect().bottom > rect.top + rect.height * 0.49)) problems.push('plaza lanes')
      const pause = document.querySelector('.world-tools .icon')
      pause.click()
      await paint()
      if (animated && getComputedStyle(scene.querySelector('.lane')).animationPlayState !== 'paused')
        problems.push('plaza pause')
      if (animated && !document.hidden) {
        await paint()
        await paint()
        if (pixels().every((value, index) => value === beforePause[index])) problems.push('campfire stalled')
      }
      pause.click()
      document.querySelector('.world-tools .glass').click()
      await paint()
      inspect('plaza-history')
      if (document.querySelectorAll('.plaza-history .list-row').length !== data['plaza?room=world'].length)
        problems.push('plaza history count')
      document.querySelector('.plaza-history .list-row').click()
      await paint()
      inspect('message-detail')
      document.querySelector('.shared-moment').close()
      document.querySelector('.plaza-history').close()
    }
    if (page === 'account/wallet') {
      const packs = [...document.querySelectorAll('button.wallet.product')]
      const catalog = data['wallet/products']
      if (packs.length !== 7 || packs.some((pack, i) =>
        pack.disabled || pack.querySelector('strong')?.textContent !== String(catalog[i].grantAmount) ||
        pack.querySelector('bdi')?.textContent.trim() !== '$' + catalog[i].price
      )) problems.push('wallet catalog')
      if (document.querySelector('.account .hint, .app-toast')) problems.push('wallet automatic warning')
      packs[0]?.click()
      await paint()
      const toast = document.querySelector('.app-toast')
      const bounds = toast?.getBoundingClientRect()
      if (!bounds || Math.abs(bounds.left + bounds.width / 2 - innerWidth / 2) > 1 ||
          Math.abs(bounds.top + bounds.height / 2 - innerHeight / 2) > 1 ||
          toast.textContent !== t('Open Doemet on your iPhone to buy diamonds.') ||
          getComputedStyle(toast).pointerEvents !== 'none') problems.push('wallet centered feedback')
      document.querySelector('.page-header .glass').click()
      await paint()
      inspect('ledger')
      if (document.querySelectorAll('.ledger .list-row').length !== 2) problems.push('ledger missing')
      document.querySelector('.ledger').close()
    }
    if (page === 'person/luna') {
      const portrait = document.querySelector('.person .portrait').getBoundingClientRect()
      const connect = document.querySelector('.person > .primary').getBoundingClientRect()
      if (Math.abs(portrait.width - connect.width + 10) > 1 || Math.abs(portrait.height - portrait.width * 240 / 317) > 1)
        problems.push('profile portrait')
      if (document.querySelectorAll('.person-facts dt').length !== 6 ||
          document.querySelectorAll('.person-words .panel').length !== 2 ||
          document.querySelector('.common-interests'))
        problems.push('profile details')
      await openProfileOptions()
      inspect('safety-options')
      if (getComputedStyle(document.querySelector('.safety .list-row')).outlineStyle !== 'none')
        problems.push('automatic focus ring')
      document.querySelector('.safety .list-row').click()
      await paint()
      inspect('report')
      const safety = document.querySelector('.safety')
      await submitReport(safety)
      const notice = document.querySelector('.app-toast')
      if (safety.open || reportsSent !== 1 || notice?.textContent !== t('Report submitted') ||
          getComputedStyle(notice).pointerEvents !== 'none')
        problems.push('report success toast')
      inspect('report-submitted')
      // 首次失败保留原文，重试连点只发一次。检查动画结束和点击跳过两种路径。
      const requests = data['users/me/requests']
      document.querySelector('.person > .primary').click()
      await paint()
      inspect('connection-intro')
      const editor = document.querySelector('#intro')
      const editorRect = editor.getBoundingClientRect()
      if (getComputedStyle(editor).direction !== document.documentElement.dir)
        problems.push('introduction placeholder direction')
      if (editorRect.height !== 96 || editorRect.width !== connect.width ||
          document.querySelector('.intro-editor small') || !document.querySelector('.intro-editor .primary:disabled'))
        problems.push('introduction layout')
      editor.value = '📷'.repeat(241)
      editor.dispatchEvent(new Event('input', { bubbles: true }))
      await nextTick()
      if (!document.querySelector('.intro-editor .primary:disabled') ||
          !document.querySelector('.intro-editor .error')?.textContent.includes('241 / 240'))
        problems.push('introduction limit')
      document.querySelector('.intro-editor .secondary').click()
      await nextTick()
      document.querySelector('.person > .primary').click()
      await paint()
      const input = document.querySelector('#intro')
      if (input.value !== editor.value) problems.push('introduction draft')
      const send = document.querySelector('.intro-editor .primary')
      const greeting =
        lang.value === 'ar' ? 'مرحبًا، أحب التصوير أيضًا! 📷' : 'Hello! I love photography too. 📷'
      input.value = greeting
      input.dispatchEvent(new Event('input', { bubbles: true }))
      await nextTick()
      send.click()
      await paint()
      if (
        !document.querySelector('.intro-editor .error') ||
        input.value !== greeting ||
        document.querySelector('.intro-delivery')
      )
        problems.push('failed introduction')
      send.click()
      send.click()
      await paint()
      const scene = document.querySelector('.intro-delivery')
      if (animated) {
        if (
          scene?.querySelectorAll('.fold').length !== 3 ||
          scene?.querySelectorAll('.escort img').length !== 5 ||
          !scene?.textContent.includes(greeting) ||
          !document.querySelector('.person').inert
        )
          problems.push('introduction flight')
        if (innerWidth === 320) scene?.querySelector('button').click()
        const deadline = performance.now() + 3500
        while (scene?.isConnected && performance.now() < deadline) await paint()
      } else if (scene) problems.push('reduced motion introduction')
      if (
        introductionAttempts !== 2 ||
        document.querySelector('.person').inert ||
        document.querySelector('.introduction p')?.textContent !== greeting ||
        document.querySelector('.intro-delivery')
      )
        problems.push('introduction result')
      inspect('introduction-pending')
      const cancel = document.querySelector('.request-pending .secondary')
      if (cancel.getBoundingClientRect().width !== connect.width || !document.querySelector('.pending-note'))
        problems.push('pending layout')
      cancel.click()
      await paint()
      if (document.querySelector('.request-pending, .person > .primary') ||
          document.querySelector('.person .pending-note')?.textContent.trim() !== t('Please wait 24 hours before requesting again.'))
        problems.push('cancel request')
      data['users/me/requests'] = requests
      person.request = null
    }
    if (page === 'setup') {
      for (let step = 1; step <= 3; step++) {
        document.querySelector('.setup > .primary').click()
        await paint()
        inspect('setup-' + step)
        if (step === 1) {
          // 仅检查是否越过屏幕无法发现日期框侵入卡片右侧内边距。
          const birthday = document.querySelector('.profile-sheet input[type=date]')
          const bio = document.querySelector('.profile-sheet textarea').getBoundingClientRect()
          for (const value of ['1997-04-18', '']) {
            birthday.value = value
            birthday.dispatchEvent(new Event('input', { bubbles: true }))
            await nextTick()
            const date = birthday.getBoundingClientRect()
            if (Math.abs(date.left - bio.left) > 1 || Math.abs(date.right - bio.right) > 1 || date.height !== 52)
              problems.push('birthday alignment')
          }
        }
        if (document.querySelectorAll('.steps .done').length !== step) problems.push('setup step ' + step)
      }
    }
    if (page === 'write') {
      // 用宽于上传限制的图片走完整选图流程。只使用此验收页的内存接口。
      const canvas = document.createElement('canvas')
      canvas.width = 3100
      canvas.height = 1550
      canvas.getContext('2d').fillRect(0, 0, 3100, 1550)
      const photo = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg'))
      canvas.width = canvas.height = 0
      const transfer = new DataTransfer()
      transfer.items.add(new File([photo], 'card.jpg', { type: photo.type }))
      const input = document.querySelector('.compose .attach input')
      input.files = transfer.files
      input.dispatchEvent(new Event('change', { bubbles: true }))
      const guide = document.querySelector('.flip-guide')
      const photoDeadline = performance.now() + 5000
      while (!guide.open && performance.now() < photoDeadline) await paint()
      await paint()
      if (!guide.open) problems.push('photo upload failed')
      else {
        const file = [...uploads.values()].at(-1)
        const uploaded = await createImageBitmap(file)
        if (uploaded.width !== 2048 || uploaded.height !== 1024 || file.size > 5242880)
          problems.push('postcard upload dimensions')
        uploaded.close()
        inspect('flip-guide')
        if (getComputedStyle(guide.querySelector('.link')).outlineStyle !== 'none' ||
            guide.querySelector('.primary').getBoundingClientRect().bottom > innerHeight ||
            guide.scrollHeight > guide.clientHeight + 1)
          problems.push('flip guide focus or controls')
        guide.querySelector('.link').click()
        await paint()
      }
      const inputBody = document.querySelector('.compose textarea')
      inputBody.value = lang.value === 'ar' ? 'تحية صغيرة من هنا' : 'A little hello from my side of the world.'
      inputBody.dispatchEvent(new Event('input', { bubbles: true }))
      await paint()
      document.querySelector('.compose .wallet').click()
      await paint()
      inspect('paper')
      const card = document.querySelector('.paper-track .postcard').getBoundingClientRect()
      const stage = document.querySelector('.paper-stage')
      const expected = Math.min(innerWidth - (innerWidth === 320 ? 40 : 48), stage.clientHeight * 2 / 3)
      if (Math.abs(card.width - expected) > 1 || Math.abs(card.height - card.width * 1.5) > 1)
        problems.push('paper ratio')
      if (document.querySelector('.paper-picker .primary').getBoundingClientRect().bottom > innerHeight)
        problems.push('paper action clipped')
      document.querySelector('.paper-choice button:last-child').click()
      await paint()
      inspect('moonlit')
      if (document.querySelector('.paper-choice b').textContent !== t('Moonlit post') ||
          !document.querySelector('.compose .wallet').textContent.includes(t('Classic paper')))
        problems.push('paper preview changed draft')
      const track = document.querySelector('.paper-track')
      const key = lang.value === 'ar' ? 'ArrowRight' : 'ArrowLeft'
      for (const expected of ['Classic', 'Snowy window']) {
        track.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
        await paint()
        if (document.querySelector('.paper-choice b').textContent !== t(expected))
          problems.push('paper wrap ' + expected)
      }
      const composer = document.querySelector('main')
      const originalBody = composer.querySelector('textarea').value
      document.querySelector('.paper-picker .primary').click()
      await paint()
      // 钱包页第一次读取时已到账。返回须恢复解锁确认，不能直接消费。
      data.wallet.balance = 205
      document.querySelector('.shortage[open] .primary').click()
      // 首次进入钱包需要加载独立路由模块，等路由确认后再计数。
      const deadline = performance.now() + 4000
      while (router.currentRoute.value.path !== '/account/wallet' && performance.now() < deadline)
        await paint()
      await paint()
      if (router.currentRoute.value.path !== '/account/wallet') problems.push('paper wallet')
      await checkBack(composer, 'paper wallet')
      if (document.querySelector('.paper-picker[open] .paper-choice b')?.textContent !== t('Snowy window') ||
          composer.querySelector('textarea').value !== originalBody ||
          !composer.querySelector('.wallet').textContent.includes(t('Classic paper')))
        problems.push('paper wallet selection')
      const picker = composer.querySelector('.paper-picker')
      if (picker.querySelectorAll('header button').length !== 1 || unlockRequests)
        problems.push('paper controls or premature purchase')
      const unlock = composer.querySelector('.paper-unlock')
      if (!unlock.open || unlockRequests || data.wallet.balance !== 205 ||
          !unlock.querySelector('section').textContent.includes((205).toLocaleString(lang.value)))
        problems.push('paper confirmation after wallet')
      unlock.querySelector('.text-button').click()
      await paint()
      if (unlockRequests || data.wallet.balance !== 205) problems.push('paper cancel charged')
      picker.querySelector('.primary').click()
      await paint()
      unlock.querySelector('.primary').click()
      unlock.querySelector('.primary').click()
      await paint()
      if (unlockRequests !== 1 || data.wallet.balance !== 5 || picker.open ||
          !composer.querySelector('.paper-editor') || composer.querySelector('textarea').value !== originalBody ||
          !composer.querySelector('.paper-name').textContent.includes(t('Owned')))
        problems.push('paper unlock or draft')
      inspect('paper-applied')
      composer.querySelector('.paper-entry').click()
      await paint()
      picker.querySelector('.paper-choice button:last-child').click()
      await paint()
      if (picker.querySelector('.primary').textContent.trim() !== t('Use Classic')) problems.push('classic free')
      picker.querySelector('.primary').click()
      await paint()
      if (composer.querySelector('.paper-lock') || !composer.querySelector('.paper-name').textContent.includes(t('Free')))
        problems.push('classic after unlock')
      composer.querySelector('.paper-entry').click()
      await paint()
      picker.querySelector('.paper-choice button:last-child').click()
      await paint()
      if (picker.querySelector('.primary').textContent.trim() !== t('Use paper')) problems.push('owned paper reuse')
      picker.querySelector('.primary').click()
      await paint()
      if (unlockRequests !== 1 || !composer.querySelector('.paper-name').textContent.includes(t('Moonlit post')))
        problems.push('paper pack charged twice')
      for (const button of composer.querySelectorAll('.carriers button')) {
        button.click()
        await paint()
        if (deliveryRequests || data.wallet.balance !== 5) problems.push('carrier selection charged')
      }
      composer.querySelector('.carriers button').click()
      await paint()
      composer.querySelector(':scope > .primary').click()
      await paint()
      const review = composer.querySelector('.review-sheet')
      if (!review.open || !review.querySelector('.primary').textContent.includes((10).toLocaleString(lang.value)))
        problems.push('paid review')
      review.querySelector('.primary').click()
      await paint()
      const shortage = composer.querySelector('.shortage')
      if (!shortage.open || shortage.querySelector('b').textContent.trim() !== (5).toLocaleString(lang.value) ||
          deliveryRequests || data.wallet.balance !== 5)
        problems.push('delivery shortfall')
      data.wallet.balance = 15
      shortage.querySelector('.primary').click()
      await paint()
      router.back()
      await paint()
      if (!review.open || deliveryRequests || data.wallet.balance !== 15 ||
          composer.querySelector('textarea').value !== originalBody ||
          !review.querySelector('.postcard .moonlit') || !review.querySelector('.postcard .photo'))
        problems.push('delivery confirmation after wallet')
      review.close()
    }
  }
  // 同一张公开照片在不同关系下只允许进入相应的资料页或写信页。
  const moss = data['users/moss']
  const published = data['bottles/shore']
  for (const state of ['friends', 'none', 'sent', 'readonly', 'own']) {
    const author = { ...moss, relationship: 'none', request: null }
    if (state === 'friends') author.relationship = 'friends'
    if (state === 'sent') author.request = { id: 'to-moss', incoming: false }
    if (state === 'readonly') author.profileOnly = true
    data['users/moss'] = author
    const item = { ...published, id: 'shore-' + state }
    if (state === 'own') Object.assign(item, { userId: initial.id, displayName: initial.displayName, avatarId: initial.avatarId })
    data['bottles/' + item.id] = item
    await router.replace('/letter/' + item.id + '?box=bottles')
    await paint()
    inspect('public-bottle-' + state)
    const detail = document.querySelector('.public-bottle')
    const action = detail?.querySelector('.bottle-action')
    if (!detail) problems.push('public bottle missing ' + state)
    if (state === 'friends') {
      if (action?.getAttribute('href') !== '/write?to=moss' || action.textContent.trim() !== t('Write'))
        problems.push('pen pal bottle action')
    } else if (state === 'sent' || state === 'none') {
      const expected = state === 'sent' ? t('Pending') : t('Connect')
      if (action?.getAttribute('href') !== '/person/moss' || action.textContent.trim() !== expected)
        problems.push(state + ' bottle action')
    } else if (action || detail?.querySelector('a[href^="/write"]'))
      problems.push(state + ' bottle permissions')
    delete data['bottles/' + item.id]
  }
  data['users/moss'] = moss

  // 单独验收空列表，返回时保持未发起写信的空态。
  const pals = data['users/me/friends']
  const history = data['users/me/requests']
  data.bottles = []
  data['users/me/friends'] = []
  data['users/me/requests'] = []
  await router.replace('/inbox?box=bottles')
  await paint()
  inspect('bottles-empty')
  const emptyInbox = document.querySelector('main.inbox')
  if (!emptyInbox.querySelector('.bottles-empty')?.textContent.includes(t('No bottles here yet')) ||
      emptyInbox.querySelector('.bottles-empty a, .bottles-empty button, .bottle-shelf-card, .pending-row') ||
      !emptyInbox.querySelector('.bottle-shelf-intro .icon[href="/write?carrier=bottle"]') ||
      emptyInbox.querySelectorAll('a[href*="carrier=bottle"]').length !== 1 ||
      emptyInbox.innerText.includes(t('Send a bottle'))) problems.push('empty bottle actions')
  await router.push('/account/friends')
  await paint()
  const tabs = document.querySelectorAll('.account .segments button[aria-pressed]')
  const emptyTitles = ['No pen pals yet', 'No requests yet', 'No sent requests']
  for (const [index, title] of emptyTitles.entries()) {
    tabs[index]?.click()
    await paint()
    inspect('connections-empty-' + index)
    const empty = document.querySelector('.contacts-empty')
    if (empty?.querySelector('h2')?.textContent !== t(title) || document.querySelector('.request-count') ||
        empty.querySelectorAll('a, button').length !== (index === 0 ? 1 : 0) ||
        (index === 0 && empty.querySelector('a[href="/discover"]')?.textContent !== t('Explore moments')))
      problems.push('empty connections ' + index)
  }
  await checkBack(emptyInbox, 'empty bottles')
  data.bottles = [published]
  data['users/me/friends'] = pals
  data['users/me/requests'] = history

  // 实测连续两次推入、弹窗拦截返回、导航栏返回及系统返回后的滚动恢复。
  await router.replace('/profile')
  await paint()
  const profile = document.querySelector('main')
  await router.push('/account/settings')
  if (animated && !document.querySelector('.navigation[data-motion="push"] .nav-preview.screen-profile'))
    problems.push('settings push')
  await paint()
  const settings = document.querySelector('main')
  settings.scrollTop = 100
  const offset = settings.scrollTop
  await router.push('/privacy')
  await paint()
  inspect('settings-privacy')
  document.querySelector('[data-page-back]').click()
  await paint()
  inspect('return-settings')
  if (
    router.currentRoute.value.path !== '/account/settings' ||
    Math.abs(document.querySelector('main').scrollTop - offset) > 1
  )
    problems.push('settings scroll')
  const confirmation = document.querySelector('main dialog')
  confirmation.showModal()
  await paint()
  router.back()
  await paint()
  if (confirmation.open || router.currentRoute.value.path !== '/account/settings') problems.push('dialog back')
  const profileReads = reads.length
  router.back()
  await paint()
  inspect('return-profile')
  if (reads.length !== profileReads || document.querySelector('main') !== profile)
    problems.push('profile reloaded')
  if (!document.querySelector('.screen-profile .tab-bar') || document.querySelector('.nav-preview'))
    problems.push('profile return')

  // 在隔离接口上核对每一层页面实例与读请求（含图片）。不向正式服务提交操作。
  async function checkBack(parentPage, name, offset) {
    const start = reads.length
    const list = parentPage.querySelector('.live-covers')
    router.back()
    await paint()
    if (document.querySelector('main') !== parentPage) problems.push(name + ' remounted')
    if (reads.length > start) problems.push(name + ' fetched ' + reads.slice(start).join(','))
    if (list && Math.abs(list.scrollLeft - offset) > 1) problems.push('live return position')
  }
  // 个人页的收藏入口打开 s352，包含动态和信件两个独立列表。
  const profileSaved = profile.querySelector('.profile-shortcuts a[href="/saved"]')
  profileSaved.click()
  const savedDeadline = performance.now() + 5000
  while (!document.querySelector('.saved .saved-empty') && performance.now() < savedDeadline) await paint()
  const saved = document.querySelector('main.saved')
  if (!saved) {
    problems.push('saved screen missing')
  } else {
    inspect('saved-empty')
    const [momentsTab, lettersTab] = saved.querySelectorAll('[role=tab]')
    const envelope = saved.querySelector('.saved-empty img')
    const heading = saved.querySelector('.saved-empty h2')
    if (!envelope || !heading || envelope.clientWidth !== 112 || envelope.clientHeight !== 112 ||
        heading.getBoundingClientRect().top - envelope.getBoundingClientRect().bottom !== 24 ||
        heading.textContent !== t('No saved moments') || momentsTab.offsetHeight !== 45 ||
        momentsTab.getAttribute('aria-selected') !== 'true' || saved.scrollHeight > saved.clientHeight + 1)
      problems.push('s352 layout')
    failSavedLetters = true
    lettersTab.click()
    await paint()
    if (!saved.querySelector('.load-state button') || saved.querySelector('.saved-empty'))
      problems.push('saved failure')
    saved.querySelector('.load-state button')?.click()
    await paint()
    inspect('saved-letters-empty')
    if (saved.querySelector('h2')?.textContent !== t('No saved letters')) problems.push('saved letters empty')
    const beforeTabs = reads.length
    momentsTab.click()
    await paint()
    if (reads.length !== beforeTabs || saved.querySelector('h2')?.textContent !== t('No saved moments'))
      problems.push('saved tabs')
    await checkBack(profile, 'saved')
  }
  letter.saved = true
  profileSaved.click()
  await paint()
  const savedWithLetter = document.querySelector('main.saved')
  savedWithLetter.querySelectorAll('[role=tab]')[1].click()
  await paint()
  inspect('saved-letter-list')
  if (!savedWithLetter.querySelector('.mail')) problems.push('saved letter missing')
  await router.push('/letter/example?box=saved')
  await paint()
  if (document.querySelectorAll('.letter-detail > .row').length !== 1) problems.push('saved postcard actions')
  document.querySelector('.letter-detail .row .secondary')?.click()
  await paint()
  await checkBack(savedWithLetter, 'saved letter')
  if (letter.saved || savedWithLetter.querySelector('h2')?.textContent !== t('No saved letters'))
    problems.push('saved last letter')
  await checkBack(profile, 'saved letters')

  // 首页三个分栏共用卡片，收藏只翻看动态。先记录每日推荐位置，再验证切换与翻页。
  await router.replace('/discover')
  await paint()
  const home = document.querySelector('main.discover')
  const [momentsButton, savedButton, mineButton] = home.querySelectorAll('.scopes button[aria-pressed]')
  const originalMoment = home.querySelector('.moment h1')?.textContent
  const originalPosition = home.querySelector('.moment-content .row small')?.textContent.trim()
  const originalDailyIndex = dailyIndex
  const originalNextRequests = nextRequests
  const beforeScopes = reads.length
  const forward = lang.value === 'ar' ? 110 : -110

  async function swipeScope(page, dx, dy = 0, end = 'pointerup') {
    const link = page.querySelector('a.mail, .mail-body, .bottle-shelf-card')
    for (const type of ['pointerdown', 'pointermove', end]) {
      const target = type === 'pointerdown' && link ? link : page
      target.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch', isPrimary: true,
        button: 0, buttons: type === end ? 0 : 1,
        clientX: innerWidth / 2 + (type === 'pointerdown' ? 0 : dx),
        clientY: innerHeight / 2 + (type === 'pointerdown' ? 0 : dy)
      }))
      if (type === 'pointermove' && link && !dy) {
        const offset = parseFloat(page.style.getPropertyValue('--card-offset'))
        const tab = parseFloat(page.style.getPropertyValue('--tab-offset'))
        const active = page.querySelector('.segments button[aria-pressed="true"]')
        const adjacent = dx === forward ? active?.nextElementSibling : active?.previousElementSibling
        if (!page.classList.contains('swiping') || Math.sign(offset) !== Math.sign(dx) ||
            Math.sign(tab) !== (adjacent ? -Math.sign(dx) : 0))
          problems.push('letters swipe direction')
      }
    }
    // 模拟滑动结束后的合成点击，不能误打开手指下方的信件或瓶子。
    if (link && !dy && end === 'pointerup')
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }))
    if (page === home) await settleCard()
    else await paint()
    if (page.classList.contains('swiping') || page.style.getPropertyValue('--card-offset') ||
        page.style.getPropertyValue('--tab-offset')) problems.push('unfinished swipe ' + end)
  }
  function checkScope(button, label, title, position) {
    const active = home.querySelectorAll('.scopes button[aria-pressed="true"]')
    if (active.length !== 1 || active[0] !== button || router.currentRoute.value.path !== '/discover' ||
        document.querySelector('main') !== home || !document.querySelector('.screen-discover .tab-bar'))
      problems.push('home scope ' + label)
    if (home.querySelector('.moment h1')?.textContent !== title ||
        home.querySelector('.moment-content .row small')?.textContent.trim() !== position)
      problems.push('home card ' + label)
  }

  await swipeScope(home, -forward)
  checkScope(momentsButton, 'first edge', originalMoment, originalPosition)
  await swipeScope(home, forward / 2, -110)
  checkScope(momentsButton, 'vertical', originalMoment, originalPosition)
  for (const end of ['pointercancel', 'lostpointercapture']) {
    await swipeScope(home, forward, 0, end)
    checkScope(momentsButton, end, originalMoment, originalPosition)
  }
  savedButton.click()
  await settleCard()
  inspect('saved-inline-empty')
  checkScope(savedButton, 'empty')
  const emptyIcon = home.querySelector('.moments-empty img')
  const explore = home.querySelector('.moments-empty .primary')
  if (emptyIcon?.clientWidth !== 72 || emptyIcon.clientHeight !== 72 ||
      home.querySelector('.moments-empty h1')?.textContent !== t('No saved moments') ||
      explore?.textContent !== t('Explore moments')) problems.push('home saved empty layout')
  explore?.click()
  await settleCard()
  checkScope(momentsButton, 'explore', originalMoment, originalPosition)
  home.querySelector('.bookmark')?.click()
  await settleCard()
  await swipeScope(home, forward)
  checkScope(savedButton, 'one saved', originalMoment, '1 / 1')
  if (!home.querySelector('.next-post:disabled') || !home.querySelector('.bookmark[aria-pressed="true"]'))
    problems.push('home saved single')

  await swipeScope(home, forward)
  const ownMoment = data['discover?scope=mine'][0].body
  checkScope(mineButton, 'mine', ownMoment, '1 / 1')
  await swipeScope(home, forward)
  checkScope(mineButton, 'last edge', ownMoment, '1 / 1')
  if (home.querySelector('.delete-own, .moment .safety')) problems.push('own card personal actions')
  for (const selector of ['.moment-content', '.moment h1', '.moment-content .author-name', '.moment-actions .connect']) {
    home.querySelector(selector)?.click()
    await paint()
    const sheet = home.querySelector('.own-moment[open]')
    if (!sheet || sheet.querySelector('.detail-caption')?.textContent !== ownMoment ||
        router.currentRoute.value.query.scope !== 'mine') problems.push('mine detail ' + selector)
    if (selector === '.moment-actions .connect') {
      inspect('home-mine-detail')
      sheet?.querySelector('.photo-actions [aria-pressed="false"]')?.click()
      await paint()
      if (!sheet?.querySelector('[aria-pressed="true"]') || !home.querySelector('.bookmark[aria-pressed="true"]'))
        problems.push('mine save sync')
    }
    sheet?.querySelector('.page-header button').click()
    await paint()
    checkScope(mineButton, 'mine detail return', ownMoment, '1 / 1')
  }
  await settleCard()
  await swipeScope(home, -forward)
  inspect('saved-inline')
  checkScope(savedButton, 'own saved', ownMoment, '1 / 2')
  for (const [title, position] of [[originalMoment, '2 / 2'], [ownMoment, '1 / 2']]) {
    home.querySelector('.next-post')?.click()
    await settleCard()
    checkScope(savedButton, 'next ' + position, title, position)
  }
  failUnsaveMoment = true
  home.querySelector('.bookmark')?.click()
  await settleCard()
  checkScope(savedButton, 'unsave failure', ownMoment, '1 / 2')
  if (!home.querySelector('.bookmark[aria-pressed="true"]') || !home.querySelector('[role=status]'))
    problems.push('home unsave failure')
  home.querySelector('.bookmark')?.click()
  await settleCard()
  checkScope(savedButton, 'unsave retry', originalMoment, '1 / 1')
  home.querySelector('.bookmark')?.click()
  await settleCard()
  checkScope(savedButton, 'last removed')
  if (home.querySelector('.moments-empty h1')?.textContent !== t('No saved moments'))
    problems.push('home saved last removed')
  // 从详情移除唯一的收藏时，底层列表变为空态，当前详情仍能继续查看。
  mineButton.click()
  await settleCard()
  home.querySelector('.bookmark')?.click()
  await settleCard()
  savedButton.click()
  await settleCard()
  home.querySelector('.moment h1')?.click()
  await paint()
  const savedOwnMoment = home.querySelector('.own-moment[open]')
  savedOwnMoment?.querySelector('.photo-actions [aria-pressed="true"]')?.click()
  await settleCard()
  if (!savedOwnMoment?.open || savedOwnMoment.querySelector('.detail-caption')?.textContent !== ownMoment ||
      !savedOwnMoment.querySelector('[aria-pressed="false"]') ||
      home.querySelector('.moments-empty h1')?.textContent !== t('No saved moments'))
    problems.push('saved own detail after unsave')
  savedOwnMoment?.querySelector('.page-header button').click()
  await paint()
  checkScope(savedButton, 'saved detail return')
  await swipeScope(home, -forward)
  checkScope(momentsButton, 'daily restored', originalMoment, originalPosition)
  if (dailyIndex !== originalDailyIndex || nextRequests !== originalNextRequests ||
      reads.includes('letters?box=saved', beforeScopes) || !home.querySelector('.bookmark[aria-pressed="false"]'))
    problems.push('home saved isolation')

  // 在首页重新收藏，去个人页打开详情。二级页取消收藏后，首页也要同步。
  home.querySelector('.bookmark')?.click()
  await settleCard()
  await router.replace('/profile')
  await paint()
  profileSaved.click()
  await paint()
  inspect('saved-moment')
  const savedWithMoment = document.querySelector('main.saved')
  if (!savedWithMoment || router.currentRoute.value.path !== '/saved' || document.querySelector('.tab-bar')) {
    problems.push('saved moment did not open a second page')
  } else {
    const open = savedWithMoment.querySelector('.saved-item-open')
    if (open?.querySelector('small')?.textContent !== originalMoment) problems.push('saved moment missing')
    open?.click()
    await paint()
    const preview = savedWithMoment.querySelector('.moment-detail[open]')
    if (preview?.querySelector('p')?.textContent !== originalMoment) problems.push('saved moment preview')
    // 收藏详情是原生模态层，举报完成后提示必须在可见的这层内。
    const menu = preview?.querySelector('.safety')
    if (menu) {
      preview.querySelector('.glass').click()
      await nextTick()
      menu.querySelector('.list-row').click()
      await nextTick()
      await submitReport(menu)
      const notice = preview.querySelector('.app-toast')
      if (menu.open || !preview.open || reportsSent !== 2 || notice?.textContent !== t('Report submitted') ||
          !notice.getClientRects().length) problems.push('saved report toast')
      inspect('saved-report-submitted')
    } else {
      problems.push('saved report menu missing')
    }
    preview?.close()
    await paint()
    if (preview?.querySelector('.app-toast')) problems.push('stale saved report toast')
    const [momentsTab, lettersTab] = savedWithMoment.querySelectorAll('[role=tab]')
    lettersTab.click()
    await paint()
    const beforeMoments = reads.length
    momentsTab.click()
    await paint()
    if (!savedWithMoment.querySelector('.saved-item') || reads.includes('discover?scope=saved', beforeMoments))
      problems.push('saved moment category')
    const bookmark = savedWithMoment.querySelector('.unsave')
    failUnsaveMoment = true
    bookmark?.click()
    await paint()
    if (!savedWithMoment.querySelector('[role=alert]') || !savedWithMoment.contains(bookmark))
      problems.push('failed unsave lost moment')
    bookmark?.click()
    await paint()
    if (savedWithMoment.querySelector('.saved-empty h2')?.textContent !== t('No saved moments') ||
        router.currentRoute.value.path !== '/saved') problems.push('saved last moment')
    await checkBack(profile, 'saved moments')
  }
  await router.replace('/discover')
  await paint()
  checkScope(momentsButton, 'return from profile', originalMoment, originalPosition)
  if (home.querySelector('.bookmark')?.getAttribute('aria-pressed') !== 'false')
    problems.push('saved return did not sync')

  // 切换信箱后，底栏、选中项、路由和信件列表必须同步，边界和取消手势保持原列表。
  await router.replace('/inbox')
  await paint()
  const inbox = document.querySelector('main.inbox')
  const letterTabs = inbox.querySelectorAll('.segments button')
  const boxSelectors = {
    inbox: '.mail.incoming .mail-body[href="/letter/example?box=inbox"]',
    travelling: '.mail.travelling.outgoing[href="/letter/flight?box=travelling"]',
    bottles: '.bottle-shelf-card[href="/letter/shore?box=bottles"]'
  }
  async function checkMailbox(box, action) {
    const route = router.currentRoute.value
    const active = inbox.querySelectorAll('.segments button[aria-pressed="true"]')
    const index = Object.keys(boxSelectors).indexOf(box)
    if (route.path !== '/inbox' || (route.query.box || 'inbox') !== box ||
        active.length !== 1 || active[0] !== letterTabs[index] || document.querySelector('main') !== inbox ||
        !document.querySelector('.screen-inbox .tab-bar')) {
      problems.push('letters tab ' + action + ' ' + box)
      return
    }
    await waitForContent('.inbox .mail-panels ' + boxSelectors[box])
    const count = box === 'bottles' ? 1 : 2
    if (inbox.querySelectorAll('.mail, .bottle-shelf-card').length !== count)
      problems.push('letters mixed lists ' + action + ' ' + box)
  }
  await checkMailbox('inbox', 'initial')
  const beforeReselect = reads.length
  letterTabs[0].click()
  await paint()
  await swipeScope(inbox, -forward)
  await checkMailbox('inbox', 'first edge')
  await swipeScope(inbox, forward / 2, -110)
  await checkMailbox('inbox', 'vertical')
  for (const end of ['pointercancel', 'lostpointercapture']) {
    await swipeScope(inbox, forward, 0, end)
    await checkMailbox('inbox', end)
  }
  if (reads.includes('letters?box=inbox', beforeReselect)) problems.push('letters redundant refresh')
  for (const box of ['travelling', 'bottles', 'bottles']) {
    await swipeScope(inbox, forward)
    await checkMailbox(box, 'forward')
  }
  for (const box of ['travelling', 'inbox']) {
    await swipeScope(inbox, -forward)
    await checkMailbox(box, 'backward')
  }
  for (const index of [2, 1, 0]) {
    letterTabs[index].click()
    await paint()
    await checkMailbox(Object.keys(boxSelectors)[index], 'tap')
  }

  letter.readAt = null
  for (const paths of [
    ['/live', '/world', '/person/luna'],
    ['/live', '/room/theo', '/person/theo'],
    ['/inbox', '/letter/example?box=inbox', '/person/luna'],
    ['/inbox', '/account/friends', '/person/other', '/write?to=other'],
    ['/discover', '/person/luna']
  ]) {
    await router.replace(paths[0])
    await paint()
    const stack = []
    let roomEntry
    for (const path of paths.slice(1)) {
      const parent = router.currentRoute.value.path
      if (parent === '/world') await waitForContent('.lane .bubble')
      if (parent === '/room/theo') await waitForContent('.room-lines article')
      if (parent === '/inbox') await waitForContent('.mail')
      if (parent === '/letter/example') await waitForContent('.letter-detail .postcard')
      const page = document.querySelector('main')
      stack.push({ page, offset: page.querySelector('.live-covers')?.scrollLeft })
      await router.push(path)
      await paint()
      if (path === '/person/other') {
        await waitForContent('.person-summary h2')
        const menu = await openProfileOptions()
        menu?.querySelector('.text-button').click()
        await nextTick()
        if (menu?.open || !document.querySelector('.person > a.primary'))
          problems.push('pen pal menu cancel')
      }
      if (path === '/room/theo') {
        roomEntry = theoHeartbeats.at(-1)
        if (!roomEntry?.viewId || roomEntry.viewId === theoHeartbeats[0].viewId) problems.push('room reentry identity')
        checkViews(firstRoomViews.theo + 1, 'room reentry')
      }
    }
    while (stack.length) {
      const { page, offset } = stack.pop()
      await checkBack(page, paths[stack.length], offset)
      if (paths[stack.length] === '/room/theo') {
        const resumed = theoHeartbeats.at(-1)
        if (!resumed?.viewId || resumed.viewId !== roomEntry?.viewId || resumed.visitId === roomEntry?.visitId)
          problems.push('room return identity')
        checkViews(firstRoomViews.theo + 1, 'return from host profile')
      }
    }
    if (paths[1].startsWith('/letter/') && (!letter.readAt || document.querySelector('.mail em')))
      problems.push('inbox still unread')
  }
  await router.push('/person/luna')
  await paint()
  document.querySelector('.person .glass').click()
  await nextTick()
  const options = document.querySelectorAll('.safety[open] .list-row')
  options[options.length - 1].click()
  await nextTick()
  const beforeBlock = reads.length
  document.querySelector('.safety[open] .primary').click()
  await paint()
  const refreshes = reads.slice(beforeBlock).filter(path => path === 'discover?scope=all')
  if (refreshes.length !== 1 || !document.querySelector('.screen-discover'))
    problems.push('block invalidation')
  if (blocksSent !== 1 || document.querySelector('.safety[open]') ||
      document.querySelector('.app-toast')?.textContent !== t('User blocked'))
    problems.push('missing block toast after navigation')
  await new Promise(resolve => setTimeout(resolve, 3400))
  if (document.querySelector('.app-toast')) problems.push('block toast did not disappear')

  async function checkMomentPublication() {
    await router.replace('/discover?scope=mine')
    await paint()
    document.querySelector('.discover .next-post')?.click()
    await settleCard(true)
    if (document.querySelector('.moment h1')?.textContent !== originalMoments[1]?.body ||
        document.querySelector('.moment-content small')?.textContent !== '2 / 2')
      return problems.push('mine second moment before posting')
    document.querySelector('.discover .toolbar a[href="/post"]')?.click()
    await paint()
    const picker = document.querySelector('.post input[type=file]')
    const caption = document.querySelector('.post input[maxlength]')
    if (!picker || !caption) return problems.push('post from mine missing')

    // 使用有辨识度的尺寸，确保返回的照片不是上一条缓存。
    const canvas = document.createElement('canvas')
    canvas.width = 96
    canvas.height = 64
    canvas.getContext('2d').fillRect(0, 0, 96, 64)
    const photo = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg'))
    const transfer = new DataTransfer()
    transfer.items.add(new File([photo], 'moment.jpg', { type: photo.type }))
    picker.files = transfer.files
    picker.dispatchEvent(new Event('change', { bubbles: true }))
    // 输入法正在选词时，旧文案即使非空也不能提交。
    const text = '新的照片 لحظة جديدة 📷'
    caption.value = 'Before composition'
    caption.dispatchEvent(new Event('input', { bubbles: true }))
    caption.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    caption.value = text
    caption.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    if (!document.querySelector('.post button.primary:disabled')) problems.push('moment submitted during composition')
    caption.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
    await nextTick()
    const submit = document.querySelector('.post button.primary:enabled')
    if (!submit) return problems.push('moment submit disabled')
    submit.click()
    submit.click()
    const uploadDeadline = performance.now() + 5000
    while (router.currentRoute.value.path === '/post' && performance.now() < uploadDeadline) await paint()
    await paint()
    inspect('published-moment')
    const mine = data['discover?scope=mine']
    const published = mine[0]
    const route = router.currentRoute.value
    const image = document.querySelector('.moment > img')
    if (image) await image.decode().catch(() => problems.push('published photo decode'))
    if (publishMomentRequests !== 1 || mine.length !== 3 || !published?.id || 'tags' in published ||
        published.body !== text || !uploads.has(published.mediaId) || route.path !== '/discover' ||
        route.query.scope !== 'mine' || (route.query.post != null && route.query.post !== published.id) ||
        document.querySelector('.moment h1')?.textContent !== text ||
        document.querySelector('.moment-content small')?.textContent !== '1 / 3' ||
        image?.naturalWidth !== 96 || image.naturalHeight !== 64)
      problems.push('mine did not show the new moment and photo')
  }

  // 完成原有收藏、删除和拉黑检查后才切换数据，保留之前的照片和动态。
  const remainingMoments = data['discover?scope=mine']
  const previousUploads = new Set(uploads.keys())
  data['discover?scope=mine'] = originalMoments.slice()
  try {
    await checkMomentPublication()
  } finally {
    data['discover?scope=mine'] = remainingMoments
    for (const id of uploads.keys()) {
      if (!previousUploads.has(id)) uploads.delete(id)
    }
  }

  async function checkBottlePublication() {
    const oldBottle = data['bottles/own?scope=mine']
    const text = 'رسالة إلى البحر 🌊\nHello, يا صديقي 👋🏽'
    data['bottles?scope=mine'] = [oldBottle]
    await router.replace('/write?carrier=bottle')
    await paint()
    const editor = document.querySelector('.compose textarea')
    if (!editor) return problems.push('bottle editor missing')
    editor.value = 'Before composition'
    editor.dispatchEvent(new Event('input', { bubbles: true }))
    editor.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    editor.value = text
    editor.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    if (!document.querySelector('.compose > .primary:disabled')) problems.push('bottle preview during composition')
    editor.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
    await nextTick()

    // 首次确认应收到真实待审冲突。模拟旧瓶审核结束后，再提交同一份草稿。
    for (const pending of [true, false]) {
      const before = submitBottleRequests
      document.querySelector('.compose > .primary')?.click()
      await paint()
      const review = document.querySelector('.review-sheet[open]')
      const checkbox = review?.querySelector('.tick input')
      const submit = review?.querySelector('button.primary')
      if (router.currentRoute.value.path !== '/write' || !checkbox || checkbox.checked || !submit?.disabled ||
          review.querySelector('.postcard.turned .paper')?.textContent.trim() !== text ||
          submitBottleRequests !== before)
        return problems.push('review must show current bottle draft before confirmation')
      inspect('review-current-bottle')
      checkbox.click()
      await nextTick()
      submit.click()
      submit.click()
      await paint()
      if (submitBottleRequests !== before + 1) return problems.push('bottle submission count')
      if (!pending) break

      await waitForContent('.review-sheet[open] .error')
      const message = t(errorText({ code: 'BOTTLE_PENDING', status: 409 }))
      if (router.currentRoute.value.path !== '/write' || !review.open ||
          review.querySelector('.error')?.textContent.trim() !== message ||
          review.querySelector('.postcard.turned .paper')?.textContent.trim() !== text ||
          data['bottles?scope=mine'].length !== 1 || data['bottles?scope=mine'][0] !== oldBottle)
        return problems.push('pending bottle conflict replaced current preview')
      inspect('bottle-review-conflict')
      review.querySelector('.page-header button').click()
      await paint()
      if (review.open || editor !== document.querySelector('.compose textarea:enabled') ||
          editor.value !== text || !data.drafts.some(item => item.body === text && !item.pending))
        return problems.push('bottle draft lost after pending conflict')
      data['bottles?scope=mine'] = []
    }

    await waitForContent('.letter-detail.pending-bottle .postcard.turned .paper')
    inspect('submitted-bottle')
    const mine = data['bottles?scope=mine']
    const item = mine[0]
    const route = router.currentRoute.value
    const paper = document.querySelector('.letter-detail.pending-bottle .postcard.turned .paper')
    if (mine.length !== 1 || !item?.id || item.id === oldBottle.id || item.status !== 'pending' ||
        item.userId !== initial.id || item.body !== text || route.path !== '/letter/' + item.id ||
        route.query.box !== 'mine' || paper?.textContent.trim() !== text ||
        data.drafts.some(draft => draft.requestId === item.requestId))
      problems.push('submitted bottle did not show the confirmed text')
  }

  const previousDrafts = data.drafts
  const previousBottles = data['bottles?scope=mine']
  data.drafts = []
  try {
    await checkBottlePublication()
  } finally {
    for (const item of data['bottles?scope=mine']) {
      if (item !== data['bottles/own?scope=mine']) delete data['bottles/' + item.id + '?scope=mine']
    }
    data['bottles?scope=mine'] = previousBottles
    data.drafts = previousDrafts
  }

  async function checkNewcomerMoments() {
    // 前一个账号已经看完今日推荐。换号后从注册表单进入，直接跳过可选资料。
    await logout()
    await nextTick()
    const newcomer = { id: 'new-reader', displayName: 'Reader', bio: '', attributes: { interestIds: [] } }
    data['users/me'] = newcomer
    data['onboarding/complete'] = { ...newcomer, onboardingCompletedAt: new Date().toISOString() }
    data['users/me/friends'] = []
    data['users/me/requests'] = []
    data['discover?scope=saved'] = []
    data['discover?scope=mine'] = []
    data['discover?scope=all'] = newcomerPosts
    for (const post of newcomerPosts) {
      const author = data['users/' + post.ownerId]
      if (!author) continue
      author.relationship = 'none'
      author.request = null
    }
    dailyIndex = 0
    newcomerFault = 'single'
    const before = nextRequests
    await router.replace('/email')
    await paint()
    const { form } = await fillRegistration('new-reader@example.invalid')
    form.requestSubmit()
    const deadline = performance.now() + 5000
    while (!document.querySelector('.setup .intro-art') && performance.now() < deadline) await paint()
    const skip = document.querySelector('.setup > .text-button')
    if (!skip || user.value?.id !== newcomer.id) return problems.push('newcomer registration')
    skip.click()
    await paint()
    const homeDeadline = performance.now() + 5000
    while (!document.querySelector('main.discover') && performance.now() < homeDeadline) await paint()
    await paint()
    if (!user.value?.onboardingCompletedAt || user.value.bio || user.value.attributes.interestIds.length ||
        document.querySelector('.discover .incomplete') || newcomerPosts.length !== 8)
      return problems.push('newcomer optional profile blocked moments')
    document.querySelector('.skip-delivery')?.click()
    for (let i = 0; i < 8; i++) {
      await settleCard(true)
      const next = document.querySelector('.next-post:enabled')
      if (!next || document.querySelector('.moment h1')?.textContent !== newcomerPosts[i].title ||
          document.querySelector('.moment .author-name')?.textContent.trim() !== newcomerPosts[i].displayName + ' ' + publicMoment ||
          document.querySelector('.moment-content .row small')?.textContent.trim() !== (i + 1) + ' / 8' ||
          document.querySelector('.moment-actions .connect')?.textContent.trim() !== t('Connect'))
        return problems.push('newcomer daily position ' + (i + 1))
      inspect('newcomer-moment-' + (i + 1))
      const home = document.querySelector('main.discover')
      home.querySelector('.author-name').click()
      await paint()
      const connect = document.querySelector('.person > button.primary')
      if (connect?.textContent.trim() !== t('Connect') || document.querySelectorAll('.person-facts dt').length !== 6 ||
          document.querySelectorAll('.person-words .panel').length !== 2 ||
          document.querySelector('.person-summary h2')?.textContent !== newcomerPosts[i].displayName)
        return problems.push('newcomer profile missing Connect or facts ' + (i + 1))
      inspect('newcomer-profile-' + (i + 1))
      if (i === 0) {
        connect.click()
        await paint()
        const intro = document.querySelector('#intro')
        intro.value = 'A winter walk'
        intro.dispatchEvent(new Event('input', { bubbles: true }))
        await nextTick()
        document.querySelector('.intro-editor .primary').click()
        await paint()
        document.querySelector('.intro-delivery button')?.click()
        await paint()
        if (document.querySelector('.request-pending .introduction p')?.textContent !== intro.value)
          return problems.push('newcomer pending message')
        await checkBack(home, 'newcomer sent')
        if (home.querySelector('.connect').textContent.trim() !== t('Pending'))
          return problems.push('newcomer pending on return')
        newcomerFault = 'empty-before'
      } else await checkBack(home, 'newcomer profile ' + (i + 1))
      if (i === 1) newcomerFault = 'empty-after'
      const beforeReselect = reads.length
      next.click()
      document.querySelector('.scopes button').click()
      if (reads.length !== beforeReselect) problems.push('reselect reset daily progress')
    }
    await paint()
    if (nextRequests !== before + 8 || !document.querySelector('.app-toast') ||
        document.querySelector('.moment h1')?.textContent !== newcomerPosts[7].title)
      problems.push('newcomer daily end')
  }
  await checkNewcomerMoments()

  parent.postMessage(
    { width: innerWidth, lang: lang.value, problems, untranslated: [...untranslated], total: checks },
    location.origin
  )
}
