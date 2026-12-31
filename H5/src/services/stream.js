import { onActivated, onBeforeUnmount, onDeactivated, ref, shallowRef, watch } from 'vue'
import { api, isConnectionFailure } from './api.js'
import { invoke, native } from './native.js'

// 只在用户点击恢复且授权成功后，向主播页面移交一次媒体流。直接打开路由不会请求权限。
export const pendingBroadcast = shallowRef(null)

export async function createLiveRoom(body, signal) {
  try {
    return await api('live', { body, signal })
  } catch (error) {
    signal.throwIfAborted()
    if (!isConnectionFailure(error)) throw error
  }
  // 服务端按主播和请求编号返回原房间，重试不能更换编号。
  return api('live', { body, signal })
}

export async function openLiveCamera(signal) {
  if (!window.RTCPeerConnection) throw { code: 'MEDIA_DENIED' }
  let source
  try {
    if (native) await invoke('capture.authorize', {}, signal)
    if (signal.aborted) return
    source = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 } },
      audio: true
    })
  } catch {
    throw { code: 'MEDIA_DENIED' }
  }
  if (signal.aborted || !source.active || (native && document.hidden)) {
    for (const track of source.getTracks()) track.stop()
    if (!signal.aborted) throw { code: 'MEDIA_DENIED' }
    return
  }
  return source
}

// 优先在原视频轨道上调整镜头。设备不支持原地切换时，单独替换视频，保留原来的麦克风。
export async function switchLiveCamera(stream, facing, signal, replaceTrack) {
  const target = facing === 'user' ? 'environment' : 'user'
  const camera = stream.getVideoTracks()[0]
  const microphone = stream.getAudioTracks()[0]
  const constraints = { facingMode: { exact: target } }

  async function replace(previous, options) {
    if (signal.aborted) return false
    let source
    try {
      source = await navigator.mediaDevices.getUserMedia(options)
      if (signal.aborted) return false
      const next = source.getTracks().find(track => track.kind === previous.kind)
      if (next?.readyState !== 'live') return false
      const actual = next.getSettings().facingMode
      if (actual && options.video && actual !== options.video.facingMode.exact) return false

      next.enabled = previous.enabled
      next.onended = previous.onended
      previous.onended = null
      source.removeTrack(next)
      stream.addTrack(next)
      stream.removeTrack(previous)
      previous.stop()
      await replaceTrack(next)
      return true
    } catch {
      return false
    } finally {
      for (const track of source?.getTracks() || []) track.stop()
    }
  }

  if (camera.readyState === 'live' && camera.applyConstraints) {
    try {
      await camera.applyConstraints(constraints)
    } catch {
      // 有的设备无法在同一条轨道上更换摄像头，下面改用单独采集。
    }
  }
  if (signal.aborted) return
  let switched = camera.readyState === 'live' && camera.getSettings().facingMode === target
  if (!switched) switched = await replace(camera, { video: constraints, audio: false })
  if (!switched && (camera.readyState === 'ended' || camera.muted)) {
    await replace(camera, { video: { facingMode: { exact: facing } }, audio: false })
  }
  // 若系统同时中断原音轨，只恢复麦克风，并在接入观众之前继承原静音状态。
  if (microphone?.readyState === 'ended') {
    await replace(microphone, { video: false, audio: true })
  }
  if (signal.aborted) return
  return switched ? target : facing
}

// 以本次响应中的服务器时间为基准，两个心跳之间按经过时长更新，不依赖设备时钟。
export function useLiveClock(room, countdown = false) {
  const seconds = ref(null)
  let baseline, receivedAt, timer
  function tick() {
    if (baseline == null) return
    const elapsed = (performance.now() - receivedAt) / 1000
    const value = countdown ? Math.ceil(baseline - elapsed) : Math.floor(baseline + elapsed)
    seconds.value = Math.max(0, value)
  }
  watch(room, value => {
    const timestamp = Date.parse(countdown ? value?.offlineUntil : value?.startedAt)
    const delta = (Date.parse(value?.serverNow) - timestamp) / 1000
    baseline = null
    seconds.value = null
    if (!Number.isFinite(delta)) return
    receivedAt = performance.now()
    baseline = countdown ? -delta : delta
    tick()
  }, { immediate: true })
  onActivated(() => {
    tick()
    timer = setInterval(tick, 1000)
  })
  onDeactivated(() => clearInterval(timer))
  onBeforeUnmount(() => clearInterval(timer))
  return seconds
}

export function liveDuration(seconds, countdown = false) {
  if (seconds == null) return '—'
  const minutes = String(Math.floor(seconds / 60)).padStart(countdown ? 1 : 2, '0')
  return minutes + ':' + String(seconds % 60).padStart(2, '0')
}

export function roomStatus(room) {
  if (room.videoLive || !room.coverId) return 'Live'
  return room.hostOnline ? 'Active chat' : 'Offline'
}

// 仅使用本机或局域网可达的候选地址，不把账号和设备信息发往第三方中继。
export function liveSession(id, video, stream, onUpdate, onFailure, viewId = crypto.randomUUID(), visitId = crypto.randomUUID()) {
  const peers = new Map()
  const controller = new AbortController()
  const signal = controller.signal
  const path = 'live/' + id
  const host = !!stream
  const startupDeadline = performance.now() + 10000
  let joined = false
  let timer, hasCover = false,
    failures = 0
  async function transmit(peer, connection, description) {
    await connection.setLocalDescription(description)
    if (connection.iceGatheringState !== 'complete') {
      await new Promise((resolve) => {
        const timeout = setTimeout(finish, 3500)
        function finish() {
          clearTimeout(timeout)
          connection.removeEventListener('icegatheringstatechange', check)
          signal.removeEventListener('abort', finish)
          resolve()
        }
        function check() {
          if (connection.iceGatheringState === 'complete') finish()
        }
        signal.addEventListener('abort', finish)
        connection.addEventListener('icegatheringstatechange', check)
      })
    }
    if (signal.aborted || connection.signalingState === 'closed' || peers.get(peer)?.connection !== connection) return
    await api(path + '/sync', {
      signal,
      body: { visitId, broadcasting: host, signal: { to: peer, ...connection.localDescription.toJSON() } }
    })
  }
  function create(peer, joined) {
    const connection = new RTCPeerConnection({ iceServers: [] })
    peers.get(peer)?.connection.close()
    peers.set(peer, { connection, joined })
    connection.ontrack = (event) => {
      if (!host && !signal.aborted && peers.get(peer)?.connection === connection)
        video.srcObject = event.streams[0]
    }
    connection.onconnectionstatechange = () => {
      if (connection.connectionState === 'failed' && !signal.aborted && peers.get(peer)?.connection === connection) {
        connection.close()
        peers.delete(peer)
        if (!host && !hasCover) onFailure({ code: 'STREAM_UNAVAILABLE' })
      }
    }
    return connection
  }
  // 每位观众独立协商，慢连接不能阻塞主播心跳或其他观众的加入。
  async function offer(member) {
    let connection
    try {
      connection = create(member.id, member.joined)
      for (const track of stream.getTracks()) connection.addTrack(track, stream)
      await transmit(member.id, connection, await connection.createOffer())
    } catch {
      // 单个观众的协商失败只影响该连接，下一次心跳再尝试。
      if (!connection) return
      connection.close()
      if (peers.get(member.id)?.connection === connection) peers.delete(member.id)
    }
  }
  async function sync() {
    try {
      const state = await api(path + '/sync', { body: { visitId, viewId, broadcasting: host }, signal })
      if (signal.aborted) return
      joined = true
      hasCover = !!state.coverId
      if (hasCover && !state.videoLive) {
        // 主播已离开。只释放视频连接，房间心跳和聊天继续使用本次访问。
        for (const record of peers.values()) record.connection.close()
        peers.clear()
        if (video?.srcObject) video.srcObject = null
      }
      onUpdate(state)
      if (signal.aborted) return
      if (host) {
        for (const [peer, record] of peers)
          if (!state.members.some((m) => m.id === peer && m.joined === record.joined)) {
            record.connection.close()
            peers.delete(peer)
          }
        for (const member of state.members) {
          if (member.id === state.hostId || peers.has(member.id)) continue
          void offer(member)
        }
      }
      for (const { from, type, sdp } of state.signals) {
        if (signal.aborted) return
        if (host) {
          const connection = peers.get(from)?.connection
          if (connection?.signalingState === 'have-local-offer')
            await connection.setRemoteDescription({ type, sdp })
        } else if (from === state.hostId) {
          const connection = create(from)
          await connection.setRemoteDescription({ type, sdp })
          await transmit(from, connection, await connection.createAnswer())
        }
      }
      failures = 0
    } catch (error) {
      if (signal.aborted) return
      failures++
      // 首次心跳前给主播短暂恢复时间，权限、会话冲突和关房立即生效。
      const recovering = host && !joined && performance.now() < startupDeadline && isConnectionFailure(error)
      if ([401, 403, 410].includes(error.status) || error.code === 'LIVE_ACTIVE' || (failures >= 3 && !recovering)) {
        onFailure(error)
        return
      }
    }
    if (!signal.aborted) timer = setTimeout(sync, 1500)
  }
  sync()
  function close(notify = true) {
    clearTimeout(timer)
    controller.abort()
    for (const record of peers.values()) record.connection.close()
    peers.clear()
    if (notify) api(path + '/control', { body: { action: 'leave', visitId, broadcasting: host } }).catch(() => {})
  }
  // 保留每名观众的连接，仅为无法替换轨道的观众在下一轮心跳重新协商。
  close.replaceTrack = async track => {
    for (const [peer, record] of peers) {
      if (signal.aborted) return
      const sender = record.connection.getSenders().find(sender => sender.track?.kind === track.kind)
      try {
        if (!sender) throw new Error('缺少对应媒体发送轨道')
        await sender.replaceTrack(track)
      } catch {
        record.connection.close()
        if (peers.get(peer) === record) peers.delete(peer)
      }
    }
  }
  return close
}
