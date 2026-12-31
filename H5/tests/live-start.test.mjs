import assert from 'node:assert/strict'
import test from 'node:test'
import { setImmediate } from 'node:timers/promises'

// 只替换系统桥接的收发端，仍经过项目自己的文件转换、取消和错误处理。
const bridge = {}
globalThis.webkit = { messageHandlers: { doemet: bridge } }
globalThis.location = { protocol: 'doemet:', host: 'app' }
globalThis.FileReader = class {
  async readAsDataURL(file) {
    this.result = 'data:image/jpeg;base64,' + Buffer.from(await file.arrayBuffer()).toString('base64')
    this.onload()
  }
}
const { upload } = await import('../src/services/content.js')
const { createLiveRoom, liveSession } = await import('../src/services/stream.js')
const file = new File(['cover'], 'cover.jpg', { type: 'image/jpeg' })
const key = crypto.randomUUID()
const uploadPath = 'media/upload?liveCoverId=' + key
const receiptPath = 'media/live-cover/' + key
const room = { mode: 'video', title: 'Winter', coverId: 'cover', requestId: crypto.randomUUID() }
const network = { error: 'NETWORK' }
const missing = { status: 200, data: { id: null } }
const found = { status: 200, data: { id: 'cover' } }

function responses(...replies) {
  const requests = []
  bridge.postMessage = async ({ action, payload }) => {
    if (action === 'cancel') return
    assert.equal(action, 'api.request')
    requests.push(payload)
    assert.ok(replies.length, '出现额外请求')
    return replies.shift()
  }
  return requests
}

test('封面已保存但回执丢失时直接取回，建房重试保持原请求编号', async () => {
  const requests = responses(network, found, network, { status: 200, data: { id: 'room' } })
  const { signal } = new AbortController()
  assert.equal(await upload(file, signal, 'cover', key), room.coverId)
  assert.equal((await createLiveRoom(room, signal)).id, 'room')
  assert.deepEqual(requests.map(item => item.path), [uploadPath, receiptPath, 'live', 'live'])
  assert.equal(requests[1].method, 'GET')
  assert.deepEqual(JSON.parse(requests[2].json), room)
  assert.deepEqual(requests[2], requests[3])
})

test('确认未保存才补传一次，第二次丢失回执仍可取回', async () => {
  const requests = responses({ status: 504 }, missing, network, found)
  assert.equal(await upload(file, new AbortController().signal, 'cover', key), 'cover')
  assert.deepEqual(requests.map(item => item.path), [uploadPath, receiptPath, uploadPath, receiptPath])
  assert.deepEqual(requests[0], requests[2])
})

test('持续断网、查不到回执、权限不足及普通上传均不会无限重试', async () => {
  const { signal } = new AbortController()
  const offline = responses(network, network)
  await assert.rejects(upload(file, signal, 'cover', key), { code: 'LIVE_COVER_UNAVAILABLE' })
  assert.equal(offline.length, 2)
  const lost = responses(network, missing, network, missing)
  await assert.rejects(upload(file, signal, 'cover', key), { code: 'LIVE_COVER_UNAVAILABLE' })
  assert.equal(lost.length, 4)
  const denied = responses({ status: 403 }, { status: 410 }, network)
  await assert.rejects(upload(file, signal, 'cover', key), { status: 403 })
  await assert.rejects(createLiveRoom(room, signal), { status: 410 })
  await assert.rejects(upload(file, signal), { code: 'NETWORK' })
  assert.deepEqual(denied.map(item => item.path), [uploadPath, 'live', 'media/upload'])
})

test('取消后迟到的封面或建房响应不能触发重试', async () => {
  for (const stage of ['cover', 'room']) {
    const controller = new AbortController()
    let count = 0
    bridge.postMessage = async ({ action }) => {
      if (action === 'cancel') return
      count++
      controller.abort()
      return network
    }
    const task = stage === 'cover' ? upload(file, controller.signal, 'cover', key) : createLiveRoom(room, controller.signal)
    await assert.rejects(task, { name: 'AbortError' })
    assert.equal(count, 1)
  }
})

test('主播首次心跳连续三次断线后可恢复，成功后恢复原有三次失败限制', async t => {
  const requests = responses(network, network, network,
    { status: 200, data: { videoLive: true, members: [], signals: [] } }, network, network, network)
  let next
  t.mock.method(globalThis, 'setTimeout', callback => { next = callback })
  const states = []
  const errors = []
  const close = liveSession('room', null, {}, state => states.push(state), error => errors.push(error))
  await setImmediate()
  for (let i = 0; i < 3; i++) await next()
  assert.equal(states.length, 1)
  assert.equal(errors.length, 0)
  for (let i = 0; i < 3; i++) await next()
  assert.equal(errors.length, 1)
  assert.equal(new Set(requests.map(request => request.json)).size, 1)
  close(false)
})

test('首播恢复有时限，权限失效、其他设备开播或房间结束立即生效', async t => {
  let now = 0
  t.mock.method(performance, 'now', () => now)
  let next
  t.mock.method(globalThis, 'setTimeout', callback => { next = callback })
  const errors = []
  const start = () => liveSession('room', null, {}, () => assert.fail(), error => errors.push(error))
  responses(network, network, network, network)
  const close = start()
  await setImmediate()
  await next()
  await next()
  assert.equal(errors.length, 0)
  now = 11000
  await next()
  assert.equal(errors.length, 1)
  close(false)
  for (const status of [401, 403, 409, 410]) {
    responses({ status, code: status === 409 ? 'LIVE_ACTIVE' : undefined })
    const stop = start()
    await setImmediate()
    assert.equal(errors.pop().status, status)
    stop(false)
  }
})

test('单个观众无法建立视频连接时，主播保留心跳，离开后停止重试', async t => {
  const state = { videoLive: true, hostId: 'host', members: [{ id: 'viewer', joined: 1 }], signals: [] }
  const requests = responses({ status: 200, data: state }, { status: 200, data: state })
  let next
  t.mock.method(globalThis, 'setTimeout', callback => { next = callback })
  const errors = []
  const states = []
  // 当前测试进程没有 RTCPeerConnection，创建观众连接会失败。
  const close = liveSession('room', null, {}, value => states.push(value), error => errors.push(error))
  await setImmediate()
  await next()
  assert.equal(states.length, 2)
  assert.equal(requests.length, 2)
  assert.deepEqual(errors, [])
  close(false)
  await next()
  assert.equal(requests.length, 2)
})
