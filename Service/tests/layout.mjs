import { readFileSync } from 'node:fs'
import { interests, limits, prices, paperPrice, topics } from '../src/catalog.mjs'
import { plazaHistory } from '../scripts/world-plaza.mjs'
import { products } from '../scripts/app-config.mjs'
import { presetProfiles } from '../scripts/preset-profiles.mjs'
import { liveRooms as originalRooms, activeRooms as rooms } from '../scripts/active-chats.mjs'

// 预览与开发库使用同一条图文种子。River 有两张图，必须按图片键区分。
function previewMoment(entry, id, ownerId) {
  return {
    id, ownerId, displayName: entry.name, mediaId: entry.photo,
    title: entry.title, body: entry.title, tags: entry.tags
  }
}

// 仅供开发服务器的布局验收入口读取，与业务库、登录态和写入接口完全隔离。
export function layoutData(query) {
  const moments = JSON.parse(readFileSync(new URL('../scripts/moments.json', import.meta.url), 'utf8'))
  const currentPage = query.get('page') ?? 'discover'
  const person = {
    ...presetProfiles.Luna,
    id: 'luna',
    displayName: 'Luna',
    avatarId: 'luna',
    relationship: 'none'
  }
  const other = {
    ...presetProfiles.June,
    id: 'other',
    displayName: 'June',
    avatarId: 'june',
    relationship: 'friends'
  }
  // 仅在隔离验收入口还原交接包里的 Moss、雪地照片和打招呼文案。
  const connections = ['account/friends', 'person/moss', 'inbox'].includes(currentPage) || query.has('matrix')
  const relation = query.get('relation') || (connections ? 'incoming' : 'none')
  const moss = {
    ...presetProfiles.Moss,
    id: 'moss',
    displayName: 'Moss',
    avatarId: 'moss',
    relationship: relation === 'friends' ? 'friends' : 'none',
    profileOnly: relation === 'readonly'
  }
  const letter = {
    id: 'example',
    senderId: 'luna',
    recipientId: 'layout-user',
    peerName: 'Luna',
    avatarId: 'luna',
    mediaId: 'luna',

    carrier: 'pigeon',
    body: 'Something to brighten your day.\n— Luna',
    status: 'arrived',
    paper: 'classic'
  }
  const now = Date.now()
  const serverNow = new Date(now).toISOString()
  const flight = {
    ...letter,
    id: 'flight',
    senderId: 'layout-user',
    recipientId: 'other',
    peerName: 'June',
    avatarId: 'june',
    mediaId: null,
    canCancel: true,
    status: 'travelling',
    zone: 'Asia/Riyadh',
    sentAt: new Date(now - 3600000).toISOString(),
    arrivalAt: new Date(now + 7200000).toISOString()
  }
  const outgoingFlight = { ...flight, serverNow }
  // 未送达的来信只返回旅程信息，避免夹具意外提供正文、照片或撤回权限。
  const incomingFlight = {
    id: 'incoming',
    senderId: other.id,
    recipientId: 'layout-user',
    peerName: other.displayName,
    avatarId: other.avatarId,
    carrier: 'pigeon',
    sentAt: flight.sentAt,
    arrivalAt: flight.arrivalAt,
    serverNow,
    status: 'travelling'
  }
  const whisper = {
    ...letter,
    id: 'whisper',
    senderId: 'elliot',
    peerName: 'Elliot',
    avatarId: 'elliot',
    carrier: 'whisper',
    status: 'travelling',
    body: 'Something to',
    mediaId: null,
    zone: flight.zone,
    sentAt: new Date(now - 14400000).toISOString(),
    arrivalAt: flight.arrivalAt
  }
  const bottle = {
    id: 'shore',
    userId: moss.id,
    displayName: moss.displayName,
    avatarId: moss.avatarId,
    topic: 'Nature',
    body: 'We took the long way home and found a hill made for sledding. What little adventure made you smile today?',
    mediaId: 'scene-moss-sledding',
    paper: 'classic',
    createdAt: new Date().toISOString(),
    isDelayed: false,
    status: 'published'
  }
  const luna = moments.find(item => item.photo === 'portrait-luna-winter')
  const june = moments.find(item => item.photo === 'portrait-june-sunshine')
  const initial = {
    id: 'layout-user',
    displayName: 'River',
    avatarId: 'river',
    bio: 'Collecting little moments and stories along the way.',
    canRequestDeletion: true,
    attributes: { coverId: 'river', interestIds: ['photography', 'books', 'nature'] }
  }
  const draft = {
    id: 'letter-card',
    carrier: 'letter',
    recipientId: other.id,
    body: 'A little hello',
    mediaId: 'river',
    paper: 'classic',
    requestId: 'card',
    topic: ''
  }
  const data = {
    drafts: currentPage === 'write' && query.has('card') ? [draft] : [],
    'users/me': initial,
    reports: query.has('matrix')
      ? [{ id: 'report', status: 'pending', reason: 'Other', createdAt: '2026-12-20T07:00:00Z' }]
      : [],
    'users/layout-user': { ...initial, interestIds: initial.attributes.interestIds },
    'users/me/blocked': query.has('blocked') || query.has('matrix') ? [person] : [],
    'wallet/transactions':
      query.has('ledger') || query.has('matrix')
        ? [
            { id: 'example-credit', type: 'delivery_refund', amount: 10, createdAt: '2026-12-20T07:00:00Z' },
            { id: 'example-debit', type: 'delivery', amount: -10, createdAt: '2026-12-19T07:00:00Z' }
          ]
        : [],
    'onboarding/config': { interests },
    'onboarding/me': { revision: 0 },
    'onboarding/draft': { revision: 1 },
    'onboarding/complete': initial,
    'users/me/friends': [],
    'users/me/requests': [],
    users: [person, other, moss],
    'users/other': other,
    'users/luna': person,
    'users/moss': moss,
    'discover?scope=all': [
      previewMoment(luna, 'example', 'luna'),
      previewMoment(june, 'second', 'other')
    ],
    'discover?scope=saved': [],
    'discover?scope=mine': [],
    'letters?box=inbox': [letter, whisper],
    'letters/example': letter,
    'letters?box=travelling': [flight],
    'letters?box=travelling&journey=1': [outgoingFlight, incomingFlight],
    'letters/flight': flight,
    'letters/flight?journey=1': outgoingFlight,
    'letters/incoming?journey=1': incomingFlight,
    'letters/sent': { ...flight, id: 'sent', status: 'arrived', canCancel: false, canRecall: true },
    'letters/whisper': whisper,
    bottles: query.has('empty') ? [] : [bottle],
    'bottles?scope=mine': [],
    'bottles/shore': bottle,
    'bottles/own?scope=mine': {
      ...bottle, id: 'own', userId: initial.id, displayName: initial.displayName, avatarId: initial.avatarId,
      topic: topics[0], body: 'What are you reading tonight?', mediaId: null, status: 'pending'
    },
    'letters/cities': ['london', 'tokyo'],
    'wallet/products': products.map(([productId, grantAmount, price]) => ({
      productId, grantAmount, price, priceCurrency: 'USD'
    })),
    wallet: { balance: 0 },
    'letters/papers': { owned: false, topics, limits, prices: { ...prices, bottle: 0 }, price: paperPrice },
    'letters/quote': { expectedPrice: 0, zone: 'Asia/Riyadh', arrivalAt: '2026-12-23T06:00:00Z' },
    live: [],
    'plaza?room=world': []
  }
  const photos = new Map([
    ['river', 'portrait-river-winter'],
    ['moss', 'scene-moss-sledding'],
    ['scene-moss-sledding', 'scene-moss-sledding'],
    ['other', 'portrait-june-sunshine']
  ])
  const guests = new Map()
  for (const entry of moments) photos.set(entry.photo, 'moment-' + entry.photo)
  // 本人的两条展示动态使用原始照片，不能按同名 River 复制公开推荐。
  if (!query.has('empty')) {
    for (const [photo, title, tags] of [
      ['portrait-river-winter', 'A quiet walk before the first snow.', ['winter', 'photography']],
      ['scene-moss-sledding', 'We found the best way down the hill.', ['nature', 'travel']]
    ]) {
      const mediaId = 'own-' + photo
      photos.set(mediaId, photo)
      data['discover?scope=mine'].push({
        id: mediaId, mediaId, ownerId: initial.id, displayName: initial.displayName, title, body: title, tags
      })
    }
  }
  // 前两条保留主页与收藏场景所需的固定编号，补足当日八条推荐。
  for (const entry of moments) {
    if (entry === luna || entry === june || data['discover?scope=all'].length === 8) continue
    const ownerId = entry.name.toLowerCase()
    data['users/' + ownerId] = {
      ...presetProfiles[entry.name], id: ownerId, displayName: entry.name, avatarId: ownerId, relationship: 'none'
    }
    photos.set(ownerId, entry.photo)
    data['discover?scope=all'].push(previewMoment(entry, entry.photo, ownerId))
  }
  for (const record of originalRooms) {
    const id = record.host.toLowerCase()
    const guest = data['users/' + id] ?? {
      ...presetProfiles[record.host], id, avatarId: id, displayName: record.host, relationship: 'none'
    }
    guests.set(record.host, guest)
    photos.set(id, id === 'river' ? 'scene-moss-sledding' : record.photo)
    data['users/' + id] ??= guest
  }
  if (query.has('pending')) data['bottles?scope=mine'].push(data['bottles/own?scope=mine'])
  if (relation === 'own') {
    Object.assign(bottle, { userId: initial.id, displayName: initial.displayName, avatarId: initial.avatarId })
    data['bottles/shore?scope=mine'] = bottle
    data['bottles?scope=mine'].push(bottle)
  }
  if (currentPage === 'inbox' || currentPage === 'letter/example') person.relationship = 'friends'
  if (!query.has('empty')) {
    data['users/me/friends'] = [other, person, moss].filter(peer => peer.relationship === 'friends')
    function request(id, peer, incoming, status, days, message) {
      if (status === 'pending') peer.request = { id, incoming }
      data['users/me/requests'].push({
        id, senderId: incoming ? peer.id : initial.id, recipientId: incoming ? initial.id : peer.id,
        status, message, createdAt: new Date(Date.now() - days * 86400000).toISOString()
      })
    }
    if (relation === 'incoming') request('received', moss, true, 'pending', 0,
      'Hi River! We both enjoy nature and books. What is your favourite place to read outdoors?')
    if (relation === 'sent') request('to-moss', moss, false, 'pending', 0, 'What trails do you like?')
    // 收到的过期申请与同一人旧的过期申请均不应出现在当前列表。
    const elliot = guests.get('Elliot')
    const cleo = guests.get('Cleo')
    const theo = guests.get('Theo')
    data.users.push(elliot, cleo, theo)
    request('to-elliot', elliot, false, 'pending', 1, 'What are you reading?')
    request('to-cleo', cleo, false, 'expired', 8, '')
    request('from-theo', theo, true, 'expired', 9, 'A note from the city.')
    request('old-elliot', elliot, false, 'expired', 10, 'An earlier note.')
    for (const [id, displayName, body] of plazaHistory) {
      const { id: authorId, avatarId } = guests.get(displayName)
      data['plaza?room=world'].push({ id, displayName, authorId, avatarId, body })
    }
  }
  // 隔离验收页用不同的历史访问数覆盖个位数、千位分组和完整数字显示。
  const previousViews = { Theo: 12344, Sofia: 999, River: 8 }
  for (const record of rooms) {
    const guest = guests.get(record.host)
    const room = {
      id: guest.id,
      hostId: guest.id,
      hostOnline: false,
      videoLive: false,
      startedAt: new Date(now - 3600000).toISOString(),
      serverNow,
      offlineUntil: null,
      avatarId: guest.id,
      coverId: 'live-' + guest.id,
      displayName: guest.displayName,
      title: record.title
    }
    photos.set(room.coverId, room.coverId)
    if (!query.has('empty')) data.live.push(room)
    data['live/' + room.id + '/sync'] = {
      ...room, members: [initial], memberCount: 1, viewCount: previousViews[record.host], signals: []
    }
    data['plaza?room=' + room.id] = record.messages.map(([name, body], index) => {
      const sender = guests.get(name)
      return {
        id: room.id + '-' + index,
        authorId: sender.id,
        displayName: name,
        avatarId: sender.avatarId,
        body
      }
    })
  }

  return { data, photos: Object.fromEntries(photos), rooms }
}
