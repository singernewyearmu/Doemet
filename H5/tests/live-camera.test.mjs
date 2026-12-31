import { test } from 'node:test'
import assert from 'node:assert/strict'
import { switchLiveCamera } from '../src/services/stream.js'

// 只提供切镜头用到的轨道属性，测试不得请求本机摄像头。
function track(kind, facingMode) {
  return {
    kind,
    readyState: 'live',
    enabled: true,
    getSettings: () => ({ facingMode }),
    stop() {
      this.readyState = 'ended'
    }
  }
}

function media(...tracks) {
  return {
    getTracks: () => tracks.slice(),
    getVideoTracks: () => tracks.filter(item => item.kind === 'video'),
    getAudioTracks: () => tracks.filter(item => item.kind === 'audio'),
    addTrack: item => tracks.push(item),
    removeTrack(item) {
      tracks = tracks.filter(current => current !== item)
    }
  }
}

test('同一视频轨能切换方向时不再申请采集，也不替换观众端轨道', async () => {
  const camera = track('video', 'user')
  const microphone = track('audio')
  microphone.enabled = false
  const current = media(camera, microphone)
  camera.applyConstraints = async options => {
    camera.getSettings = () => ({ facingMode: options.facingMode.exact })
  }
  const signal = new AbortController().signal
  const changes = []
  const result = await switchLiveCamera(current, 'user', signal, item => changes.push(item))
  assert.equal(result, 'environment')
  assert.deepEqual(changes, [])
  assert.deepEqual(current.getTracks(), [camera, microphone])
  assert.equal(microphone.enabled, false)
})

test('旧镜头和麦克风同时中断时，恢复的音轨在发送给观众前已经静音', async t => {
  const camera = track('video', 'user')
  const microphone = track('audio')
  microphone.enabled = false
  const current = media(camera, microphone)
  const next = track('video', 'environment')
  const audio = track('audio')
  const requests = []
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      async getUserMedia(options) {
        requests.push(options)
        if (options.audio) return media(audio)
        camera.stop()
        microphone.stop()
        return media(next)
      }
    }
  })
  t.after(() => { delete navigator.mediaDevices })
  const sent = []
  const facing = await switchLiveCamera(current, 'user', new AbortController().signal, item => {
    sent.push([item.kind, item.enabled])
  })
  assert.equal(facing, 'environment')
  assert.deepEqual(requests, [
    { video: { facingMode: { exact: 'environment' } }, audio: false },
    { video: false, audio: true }
  ])
  assert.deepEqual(sent, [['video', true], ['audio', false]])
  assert.deepEqual(current.getTracks(), [next, audio])
})

test('离开房间后才返回的新镜头立即释放，不交给原来的观众', async t => {
  const current = media(track('video', 'user'), track('audio'))
  const controller = new AbortController()
  const lateCamera = track('video', 'environment')
  const pending = Promise.withResolvers()
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true, value: { getUserMedia: () => pending.promise }
  })
  t.after(() => { delete navigator.mediaDevices })
  const sent = []
  const switching = switchLiveCamera(current, 'user', controller.signal, item => sent.push(item))
  controller.abort()
  pending.resolve(media(lateCamera))
  assert.equal(await switching, undefined)
  assert.equal(lateCamera.readyState, 'ended')
  assert.deepEqual(sent, [])
})
