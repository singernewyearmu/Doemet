<script setup>
import { invoke, native, nativeBlob } from '../services/native.js'
import { ref, computed, inject, onActivated, onDeactivated, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { user, api, errorText } from '../services/api.js'
import { useTask } from '../services/task.js'
import { lang, t } from '../services/language.js'
import { liveSession, pendingBroadcast, switchLiveCamera } from '../services/stream.js'
import { lengthOf } from '../services/content.js'
import SafetyMenu from '../components/SafetyMenu.vue'
import MediaImage from '../components/MediaImage.vue'
import LiveChat from '../components/LiveChat.vue'
import CreateRoom from '../components/CreateRoom.vue'
import EndLiveDialog from '../components/EndLiveDialog.vue'
import PlazaCampfire from '../components/PlazaCampfire.vue'
import PageHeader from '../components/PageHeader.vue'
const route = useRoute(),
  router = useRouter()
const host = route.name === 'host',
  world = route.name === 'world'
const room = ref(route.params.id || ''),
  title = ref(''),
  hostId = ref(''),
  members = ref([]),
  video = ref(),
  endDialog = ref()
const { run, problem, busy, cancel } = useTask()
const updates = inject('pageUpdates')
const showToast = inject('showToast')
const active = ref(false),
  muted = ref(true),
  streaming = ref(false)
const messages = ref([]),
  text = ref(''),
  emojis = ref(false),
  recording = ref(false),
  listen = ref(''),
  playing = ref(''),
  network = ref('')
const chatRoom = ref(null)
const videoRoom = ref(null)
const roomUnavailable = ref(false)
const microphoneOff = ref(false)
const facing = ref('user')
let switchingStream = null
let visitId
let stopping = false
const presenting = computed(() => host && active.value)
const audience = computed(() => members.value.filter(member => member.id !== hostId.value))
const currentRoom = computed(() => chatRoom.value || videoRoom.value)
// 房间页面只计一次浏览。资料页返回及断线重连各有新心跳，但共用本次浏览编号。
const viewId = crypto.randomUUID()
// 进房成功不代表已经收到视频。等不到首帧或断流时退出本次连接，允许重新加入。
watch([() => !!videoRoom.value, streaming], ([inRoom, playing], previous, onCleanup) => {
  if (!inRoom || playing || host) return
  // 带封面直播需留出主播心跳过期与下一轮同步的时间。
  const timeout = setTimeout(() => failure({ code: 'STREAM_UNAVAILABLE' }), videoRoom.value.coverId ? 32000 : 20000)
  onCleanup(() => clearTimeout(timeout))
})
const historyLoaded = ref(false)
const managesRoom = computed(() => chatRoom.value?.hostId === user.value?.id && !!chatRoom.value)
let heartRequest = crypto.randomUUID()
const paused = ref(false)
const historyDialog = ref()
const historyOpen = ref(false)
const messageDialog = ref()
const viewers = ref()
const selectedId = ref('')
const selected = computed(() => messages.value.find((message) => message.id === selectedId.value))
const lanes = computed(() => {
  const rows = [[], [], []]
  messages.value
    .slice(-12)
    .reverse()
    .forEach((item, index) => rows[index % 3].push(item))
  return rows
})
function showHistory() {
  historyOpen.value = true
  historyDialog.value.showModal()
}
function showMessage(id) {
  selectedId.value = id
  messageDialog.value.showModal()
}
function closeMessage() {
  stopAudio()
  selectedId.value = ''
}
function blocked() {
  const author = selected.value?.authorId
  messageDialog.value.close()
  historyDialog.value?.close()
  if (currentRoom.value && author === hostId.value) return exit()
  messages.value = messages.value.filter((message) => message.authorId !== author)
  refresh()
}
const mutedHere = computed(() => members.value.find((m) => m.id === user.value.id)?.muted)
const url = computed(() => 'plaza?room=' + (room.value || 'world'))
let stream,
  recorder,
  voice,
  timeout,
  interval,
  closeRoom,
  closed = false,
  audio,
  requestId = crypto.randomUUID(),
  poll
function changed() {
  requestId = crypto.randomUUID()
}
function release() {
  if (native && recording.value) invoke('voice.cancel').catch(() => {})
  if (recorder) {
    recorder.onstop = null
    if (recorder.state !== 'inactive') recorder.stop()
    for (const track of recorder.stream.getTracks()) track.stop()
    recorder = null
  }
  clearTimeout(timeout)
  recording.value = false
}
function discard() {
  release()
  if (listen.value) URL.revokeObjectURL(listen.value)
  listen.value = ''
  voice = null
  changed()
}
function stopAudio() {
  if (audio) {
    audio.pause()
    URL.revokeObjectURL(audio.src)
  }
  playing.value = ''
  audio = null
}
// 切后台或系统手势退场时立即停止采集，等服务器确认暂离期限后，再更新对应房间。
function pauseOnExit() {
  const id = room.value
  const leaving = { id, hostOnline: false, videoLive: false }
  updates.room.value = leaving
  closeRoom(false)
  closeRoom = null
  api('live/' + id + '/control', { body: { action: 'pause', visitId, broadcasting: true } })
    .then(result => {
      if (updates.room.value !== leaving) return
      updates.room.value = { ...leaving, offlineUntil: result.offlineUntil, serverNow: result.serverNow }
    })
    .catch(error => {
      if (updates.room.value !== leaving) return
      if (error.status === 410) updates.room.value = { id, ended: true }
      else updates.room.value = { id, syncOnReturn: true }
    })
}
function cleanup(keepMessages = false) {
  cancel()
  poll?.abort()
  poll = null
  if (closeRoom && host && room.value) pauseOnExit()
  if (!keepMessages) {
    chatRoom.value = null
    historyLoaded.value = false
    messages.value = []
    hostId.value = ''
  }
  videoRoom.value = null
  microphoneOff.value = false
  muted.value = true
  members.value = []
  messageDialog.value?.close()
  historyDialog.value?.close()
  viewers.value?.close()
  endDialog.value?.close()
  clearInterval(interval)
  interval = null
  closed = true
  closeRoom?.()
  closeRoom = null
  if (stream) {
    for (const track of stream.getTracks()) {
      track.onended = null
      track.stop()
    }
  }
  switchingStream = null
  if (video.value) video.value.srcObject = null
  stream = null
  streaming.value = false
  active.value = false
  if (voice || recorder || recording.value) discard()
  stopAudio()
}
function exit() {
  // 主动退房时关闭管理弹窗，避免路由把这次返回当成取消操作。
  endDialog.value?.close()
  viewers.value?.close()
  messageDialog.value?.close()
  // 由卸载钩子释放媒体，保留退场瞬间的封面和会话。
  if (router.options.history.state?.back === '/live') router.back()
  else router.replace('/live')
}
function failure(error) {
  if (stopping && error.status !== 410) return
  cleanup()
  if (error.status === 410) updates.room.value = { id: room.value, ended: true }
  if (host && room.value) {
    showToast(errorText(error))
    return exit()
  }
  roomUnavailable.value = !world && !host && [403, 410].includes(error.status)
  if (roomUnavailable.value) problem.value = 'This room is no longer available.'
  else problem.value = errorText(error)
}
async function refresh(force = false) {
  if (closed) return
  if (poll && !force) return
  if (poll) poll.abort()
  const controller = new AbortController()
  poll = controller
  try {
    const result = await api(url.value, { signal: controller.signal })
    if (closed || controller.signal.aborted) return
    if (playing.value && !result.some((item) => item.id === playing.value)) stopAudio()
    messages.value = result
    historyLoaded.value = true
    network.value = ''
    if (selectedId.value && !selected.value) messageDialog.value?.close()
  } catch (error) {
    if (controller.signal.aborted) return
    if (error.status === 410) return failure(error)
    network.value = errorText(error)
  } finally {
    if (poll === controller) poll = null
  }
}
function chat() {
  if (!historyLoaded.value) refresh()
  interval = setInterval(refresh, chatRoom.value ? 1800 : 3000)
}
function connect(broadcastVisit) {
  if (active.value || roomUnavailable.value) return
  if (!host && room.value && closed) problem.value = ''
  if (host && !window.RTCPeerConnection) return failure({ code: 'MEDIA_DENIED' })
  closed = false
  active.value = true
  visitId = host && broadcastVisit ? broadcastVisit : crypto.randomUUID()
  closeRoom = liveSession(
    room.value,
    video.value,
    stream,
    (state) => {
      if (stopping) return
      const previous = currentRoom.value
      if (state.coverId && (!previous || previous.hostOnline !== state.hostOnline || previous.videoLive !== state.videoLive)) {
        const { id, title, coverId, displayName, avatarId, hostId, hostOnline, videoLive } = state
        updates.room.value = {
          id, title, coverId, displayName, avatarId, hostId, hostOnline, videoLive,
          serverNow: state.serverNow, offlineUntil: state.offlineUntil, startedAt: state.startedAt
        }
      }
      if (state.coverId && !state.videoLive) {
        if (host) return failure({ code: 'STREAM_UNAVAILABLE' })
        videoRoom.value = null
        streaming.value = false
        chatRoom.value = state
      } else {
        if (!window.RTCPeerConnection) return failure({ code: 'STREAM_UNAVAILABLE' })
        chatRoom.value = null
        const owner = state.members.find(member => member.id === state.hostId)
        videoRoom.value = {
          id: room.value, hostId: state.hostId, title: state.title,
          videoLive: true, coverId: state.coverId, hostOnline: state.hostOnline,
          avatarId: state.avatarId || owner?.avatarId,
          displayName: state.displayName || owner?.displayName,
          viewCount: state.viewCount,
          serverNow: state.serverNow, startedAt: state.startedAt
        }
      }
      hostId.value = state.hostId
      members.value = state.members
      title.value = state.title
      if (host && state.hostId !== user.value.id) return failure({ code: 'ROOM_ENDED' })
      if (!interval) chat()
    },
    failure,
    viewId,
    visitId
  )
}
function background() {
  if (!native || !document.hidden) return
  if (recording.value) release()
  if (stream) {
    cleanup()
    exit()
  }
}
onActivated(() => {
  document.addEventListener('visibilitychange', background)
  closed = false
  if (world) chat()
  else if (!host) connect()
  else if (pendingBroadcast.value && pendingBroadcast.value.id === route.query.resume) {
    const prepared = pendingBroadcast.value
    pendingBroadcast.value = null
    broadcast(prepared.id, prepared.source, prepared.visitId)
  }
})
onDeactivated(() => {
  // 进入个人页要释放房间心跳及音视频；保留消息和输入，回来只重连会话。
  document.removeEventListener('visibilitychange', background)
  if (!closed) cleanup(true)
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', background)
  cleanup()
})
function captureEnded(event) {
  // iOS 可能在新镜头就绪前结束旧轨道。切换期间由切换逻辑恢复采集，过期事件不能触发退房。
  if (!stream || switchingStream === stream || !stream.getTracks().includes(event.target)) return
  failure({ code: 'MEDIA_DENIED' })
}
function broadcast(id, source, broadcastVisit) {
  problem.value = ''
  room.value = id
  stream = source
  facing.value = source.getVideoTracks()[0]?.getSettings().facingMode || 'user'
  video.value.srcObject = stream
  for (const track of stream.getTracks()) track.onended = captureEnded
  connect(broadcastVisit)
}
function switchCamera() {
  if (!stream || !closeRoom || busy.value) return
  const current = stream
  run(async signal => {
    switchingStream = current
    try {
      const direction = await switchLiveCamera(current, facing.value, signal, closeRoom.replaceTrack)
      if (signal.aborted || current !== stream) return
      // 新旧镜头都不可用时沿用暂离倒计时，不能让空流的 play() 一直锁住整排按钮。
      if (!current.getVideoTracks().some(track => track.readyState === 'live')) {
        return failure({ code: 'STREAM_UNAVAILABLE' })
      }
      if (direction === facing.value) showToast('Could not switch cameras.')
      facing.value = direction
      const player = video.value
      if (player.srcObject !== current || player.paused || player.ended) {
        player.srcObject = current
        player.play().catch(() => {
          if (stream === current && player.paused) showToast('Could not switch cameras.')
        })
      }
      if (!signal.aborted && current.getAudioTracks()[0]?.readyState === 'ended') {
        showToast(errorText({ code: 'MEDIA_DENIED' }))
      }
    } catch {
      if (!signal.aborted) showToast('Could not switch cameras.')
    } finally {
      if (switchingStream === current) switchingStream = null
    }
  })
}
function toggleSound() {
  if (host) {
    if (!stream || busy.value) return
    microphoneOff.value = !microphoneOff.value
    for (const track of stream.getAudioTracks()) track.enabled = !microphoneOff.value
    return
  }
  const player = video.value
  if (!player?.srcObject) return
  muted.value = !muted.value
  player.muted = muted.value
  // 系统不允许有声播放时，恢复静音画面，保留手动重试的入口。
  if (muted.value) return
  const source = player.srcObject
  player.play().catch(() => {
    if (player.srcObject !== source) return
    muted.value = true
    player.muted = true
    player.play().catch(() => { streaming.value = false })
  })
}
function commentAction(muted) {
  if (lang.value === 'ar') return t(muted ? 'Unmute comments' : 'Mute comments')
  return t(muted ? 'Unmute' : 'Mute')
}
function control(action, target) {
  run(async (signal) => {
    stopping = action === 'end' || action === 'pause'
    try {
      const result = await api('live/' + room.value + '/control', {
        body: { action, target, visitId, broadcasting: host }, signal
      })
      if (signal.aborted) return
      if (stopping) {
        closeRoom?.(false)
        closeRoom = null
        if (action === 'end') updates.room.value = { id: room.value, ended: true }
        else updates.room.value = {
          id: room.value, hostOnline: false, videoLive: false,
          offlineUntil: result.offlineUntil, serverNow: result.serverNow
        }
        return exit()
      }
    } catch (error) {
      if (signal.aborted) return
      if (error.status !== 410) throw error
      closeRoom?.(false)
      closeRoom = null
      updates.room.value = { id: room.value, ended: true }
      return exit()
    } finally {
      stopping = false
    }
    const member = members.value.find((m) => m.id === target)
    if (action === 'kick') members.value = members.value.filter((m) => m.id !== target)
    else if (member) member.muted = action === 'mute'
  })
}
function record() {
  if (native) {
    run(async signal => {
      if (recording.value) {
        clearTimeout(timeout)
        try {
          const result = await invoke('voice.stop', {}, signal)
          voice = nativeBlob(result.file, 'audio/mp4')
          listen.value = URL.createObjectURL(voice)
          changed()
        } finally {
          recording.value = false
        }
        return
      }
      stopAudio()
      try {
        await invoke('voice.start', {}, signal)
        recording.value = true
        timeout = setTimeout(record, 60000)
      } catch (error) {
        invoke('voice.cancel').catch(() => {})
        throw error
      }
    })
    return
  }
  if (recording.value) {
    if (recorder.state === 'recording') recorder.stop()
    return
  }
  run(async (signal) => {
    let mic
    try {
      stopAudio()
      mic = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (signal.aborted) {
        for (const track of mic.getTracks()) track.stop()
        return
      }
      recorder = new MediaRecorder(mic)
      const chunks = []
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      recorder.onerror = () => {
        release()
        problem.value = 'Unsupported recording. Try again.'
      }
      recorder.onstop = () => {
        voice = new Blob(chunks, { type: recorder.mimeType.split(';')[0] })
        listen.value = URL.createObjectURL(voice)
        changed()
        release()
      }
      recorder.start()
      recording.value = true
      timeout = setTimeout(() => {
        if (recorder?.state === 'recording') recorder.stop()
      }, 60000)
    } catch {
      mic?.getTracks().forEach((track) => track.stop())
      throw { code: 'MEDIA_DENIED' }
    }
  })
}
function play(id) {
  const stop = playing.value === id
  stopAudio()
  if (stop) return
  run(async (signal) => {
    const blob = await api('plaza/' + id + '/audio', { binary: true, signal })
    if (signal.aborted) return
    audio = new Audio(URL.createObjectURL(blob))
    playing.value = id
    audio.onended = stopAudio
    try {
      await audio.play()
    } catch {
      stopAudio()
      throw { code: 'INVALID_AUDIO' }
    }
  })
}
function post(heart = false) {
  if (mutedHere.value || (!heart && !voice && (!text.value.trim() || lengthOf(text.value) > 500))) return
  run(async (signal) => {
    let body = { body: heart ? '💗' : text.value.trim() }
    if (voice) {
      body = new FormData()
      body.append('file', voice, 'voice')
    }
    const key = heart ? heartRequest : requestId
    await api(url.value + '&requestId=' + key, { body, signal })
    if (signal.aborted) return
    if (heart) heartRequest = crypto.randomUUID()
    else {
      text.value = ''
      discard()
      emojis.value = false
    }
    // 发送完成后废弃旧的列表请求，避免迟到结果盖掉刚发送的消息。
    await refresh(true)
  })
}
</script>
<template>
  <main
    class="page stack community"
    :class="{ world, broadcasting: active, preflight: host && !active, 'cover-room': currentRoom,
      'video-room': videoRoom, presenting }"
  >
    <LiveChat
      v-if="currentRoom"
      :room="currentRoom"
      :on-air="!!videoRoom"
      :presenting="presenting"
      :viewer-count="audience.length"
      :playing="streaming"
      :messages="messages"
      :loaded="historyLoaded"
      :busy="busy"
      :muted="!!mutedHere"
      :problem="problem"
      :network="network"
      :model-value="text"
      @update:model-value="
        (value) => {
          text = value
          changed()
        }
      "
      @message="showMessage"
      @leave="exit"
      @end="problem = ''; endDialog.open()"
      @manage="problem = ''; viewers.showModal()"
      @pause="control('pause')"
      @switch-camera="switchCamera"
      @send="post"
      @retry="refresh(true)"
      @cancel="cancel"
    >
      <template #audio>
        <button class="icon stream-audio" :class="{ silent: host ? microphoneOff : muted }"
          :disabled="!host && !streaming"
          :aria-label="$t((host ? microphoneOff : muted) ? 'Unmute' : 'Mute')" @click="toggleSound">
          <img v-if="host && microphoneOff" class="line-icon" src="/art/08-ui-icons/mic-off.svg" alt="" />
          <img v-else-if="host" src="/assets/live/mic.svg" alt="" />
          <img v-else-if="muted" src="/assets/room-muted.svg" alt="" />
          <img v-else class="line-icon" src="/art/08-ui-icons/volume-2.svg" alt="" />
        </button>
      </template>
    </LiveChat>
    <PageHeader v-else :title="world ? 'World plaza' : host ? 'Go live' : 'Live'" back="/live">
      <div class="row world-tools" v-if="world">
        <button
          class="icon"
          :aria-label="$t(paused ? 'Resume messages' : 'Pause messages')"
          @click="paused = !paused"
        >
          <img
            class="line-icon"
            :src="paused ? './art/08-ui-icons/play.svg' : './art/08-ui-icons/pause.svg'"
            alt=""
          />
        </button>
        <button class="icon glass" :aria-label="$t('Plaza messages')" @click="showHistory">
          <img class="line-icon" src="/art/08-ui-icons/circle-help.svg" alt="" />
        </button>
      </div>
      <SafetyMenu v-if="hostId && !host" :peer="hostId" kind="live" :target="room" @blocked="exit" />
    </PageHeader>
    <template v-if="world">
      <section class="plaza-scene" :class="{ paused: paused || selectedId }">
        <PlazaCampfire />
        <p v-if="!historyLoaded && !network" class="hint">{{ $t('Loading') }}</p>
        <p v-else-if="!messages.length && !network" class="hint">{{ $t('Nothing here yet.') }}</p>
        <div class="lane" v-for="(items, index) in lanes" :key="index">
          <article class="bubble" v-for="item in items" :key="item.id">
            <RouterLink class="face-icon" :to="'/person/' + item.authorId" :aria-label="item.displayName">
              <MediaImage size="thumb" v-if="item.avatarId" :id="item.avatarId" /><span v-else>{{
                item.displayName?.[0]
              }}</span>
            </RouterLink>
            <button @click="showMessage(item.id)">
              <small>{{ item.displayName }}</small>
              <span dir="auto">{{ item.body || $t('Play voice') }}</span>
            </button>
          </article>
        </div>
      </section>
      <dialog class="sheet plaza-history" ref="historyDialog" @close="historyOpen = false">
        <header class="page-header">
          <button class="icon" :aria-label="$t('Back')" @click="historyDialog.close()">
            <img src="/assets/back.svg" alt="" />
          </button>
          <h1>{{ $t('Plaza messages') }}</h1>
        </header>
        <p v-if="network" class="error">{{ $t(network) }}</p>
        <p v-else-if="!historyLoaded" class="hint">{{ $t('Loading') }}</p>
        <p v-else-if="!messages.length" class="hint">{{ $t('Nothing here yet.') }}</p>
        <button class="list-row" v-for="item in historyOpen ? messages : []" :key="item.id" @click="showMessage(item.id)">
          <span class="face-icon"
            ><MediaImage size="thumb" v-if="item.avatarId" :id="item.avatarId" /><template v-else>{{
              item.displayName?.[0]
            }}</template></span
          >
          <span class="grow"
            ><small>{{ item.displayName }}</small
            ><bdi>{{ item.body || $t('Play voice') }}</bdi></span
          >
          <img src="/assets/next.svg" alt="" />
        </button>
      </dialog>
    </template>
    <dialog v-if="world || currentRoom" class="sheet shared-moment" ref="messageDialog" @close="closeMessage">
      <header class="page-header">
        <button class="icon" :aria-label="$t('Back')" @click="messageDialog.close()">
          <img src="/assets/back.svg" alt="" />
        </button>
        <h1>{{ $t(world ? 'A shared moment' : 'Message') }}</h1>
        <SafetyMenu
          v-if="selected && selected.authorId !== user.id"
          :key="selected.id"
          :peer="selected.authorId"
          :name="selected.displayName"
          kind="plaza"
          :target="selected.id"
          @blocked="blocked"
        />
      </header>
      <template v-if="selected">
        <component :is="presenting ? 'div' : 'RouterLink'" :to="presenting ? undefined : '/person/' + selected.authorId" class="row author">
          <div class="face-icon">
            <MediaImage size="thumb" v-if="selected.avatarId" :id="selected.avatarId" /><span v-else>{{
              selected.displayName?.[0]
            }}</span>
          </div>
          <div class="grow">
            <bdi>{{ selected.displayName }}</bdi>
            <p>{{ world ? $t('World plaza') : title }} · {{ $t('Public') }}</p>
          </div>
        </component>
        <p v-if="selected.body" class="panel" dir="auto">{{ selected.body }}</p>
        <button v-else class="secondary" @click="play(selected.id)" :disabled="busy || recording || !!listen">
          {{ $t(playing === selected.id ? 'Stop' : 'Play voice') }}
        </button>
        <p v-if="problem" class="error">{{ $t(problem) }}</p>
        <RouterLink v-if="!presenting" class="primary" :to="'/person/' + selected.authorId">
          <img class="line-icon" src="/art/08-ui-icons/user-plus.svg" alt="" />{{
            $t(selected.authorId === user.id || selected.profileOnly ? 'Profile' : 'Connect')
          }}
        </RouterLink>
      </template>
    </dialog>
    <template v-if="!world">
      <CreateRoom v-if="host && !active" v-model="title" :initial-problem="problem" @broadcast="broadcast" />
      <video
        v-show="!!videoRoom"
        :class="{ mirrored: host && facing === 'user' }"
        ref="video"
        playsinline
        autoplay
        :muted="host || muted"
        @playing="streaming = true"
        @waiting="streaming = false"
        @stalled="streaming = false"
      ></video>
    </template>
    <template v-if="host || managesRoom">
      <dialog ref="viewers" class="live-viewers" aria-labelledby="viewers-heading" @close="problem = ''">
        <header>
          <h2 id="viewers-heading">{{ $t('Viewers') }}</h2>
          <button class="icon close" :aria-label="$t('Close')" @click="viewers.close()">
            <img src="/assets/live/close.svg" alt="" />
          </button>
        </header>
        <p v-if="!audience.length">{{ $t('No viewers yet') }}</p>
        <div v-for="m in audience" :key="m.id" class="viewer-row">
          <span class="face-icon">
            <MediaImage v-if="m.avatarId" size="thumb" :id="m.avatarId" />
            <span v-else>{{ m.displayName?.[0] }}</span>
          </span>
          <bdi>{{ m.displayName }}</bdi>
          <button class="moderate" :disabled="busy" @click="control(m.muted ? 'unmute' : 'mute', m.id)"
            :aria-label="$t(m.muted ? 'Unmute comments' : 'Mute comments') + ' · ' + m.displayName">
            {{ commentAction(m.muted) }}
          </button>
          <button class="icon remove-viewer" :disabled="busy" :aria-label="$t('Remove') + ' ' + m.displayName" @click="control('kick', m.id)">
            <img src="/assets/live/remove.svg" alt="" />
          </button>
        </div>
        <p v-if="problem" role="alert" class="error">{{ $t(problem) }}</p>
        <button v-if="managesRoom" class="secondary danger" :disabled="busy" @click="endDialog.open()">
          {{ $t('Close room') }}
        </button>
      </dialog>
      <EndLiveDialog ref="endDialog" :busy="busy" :problem="problem" @end="control('end')" />
    </template>
    <template v-if="world">
      <section class="composer stack">
        <small v-if="world"
          >{{ $t('Public') }} · <bdi>{{ user.displayName }}</bdi></small
        >
        <p v-if="mutedHere">{{ $t('You are muted.') }}</p>
        <template v-else>
          <audio v-if="listen" :src="listen" controls></audio>
          <div class="chips" v-if="emojis">
            <button
              v-for="e in ['👋', '🌷', '☺️', '✨', '💜', '🥰']"
              :key="e"
              class="icon"
              @click="
                () => {
                  text += e
                  changed()
                }
              "
            >
              {{ e }}
            </button>
          </div>
          <div class="row compose-line">
            <button class="pill" v-if="listen" @click="discard" :disabled="busy">{{ $t('Discard') }}</button>
            <template v-else-if="recording">
              <button class="icon" :aria-label="$t('Stop')" @click="record">
                <img class="line-icon" src="/art/08-ui-icons/square.svg" alt="" />
              </button>
              <span>{{ $t('Recording · 60s max') }}</span>
            </template>
            <template v-else>
              <button class="icon" :aria-label="$t('Emoji')" @click="emojis = !emojis">
                <img class="line-icon" src="/art/08-ui-icons/smile.svg" alt="" />
              </button>
              <div class="row input-shell grow">
                <input
                  class="grow"
                  v-model="text"
                  dir="auto"
                  :disabled="busy"
                  :aria-label="$t('Message')"
                  :placeholder="$t('Say something...')"
                  @input="changed"
                />
                <button
                  v-if="world && !text"
                  class="icon"
                  :aria-label="$t('Record voice')"
                  :disabled="busy"
                  @click="record"
                >
                  <img class="line-icon" src="/art/08-ui-icons/mic.svg" alt="" />
                </button>
              </div>
            </template>
            <button
              v-if="!recording"
              class="icon send-message"
              :aria-label="$t('Send')"
              :disabled="busy || (!text.trim() && !listen) || lengthOf(text) > 500"
              @click="post()"
            >
              <img class="line-icon" src="/art/08-ui-icons/arrow-up.svg" alt="" />
            </button></div
        ></template>
        <p v-if="network" class="error">
          {{ $t(network) }}
          <button v-if="world" class="text-button" @click="refresh()">{{ $t('Try again') }}</button>
        </p>
        <p v-if="problem" class="error">{{ $t(problem) }}</p>
      </section>
    </template>
    <section v-else-if="!host && !currentRoom" class="room-connection" role="status">
      <template v-if="active">
        <span class="spinner"></span>
        <p>{{ $t('Joining the room…') }}</p>
      </template>
      <template v-else-if="problem">
        <img src="/art/08-ui-icons/video-off.svg" alt="" />
        <p>{{ $t(problem) }}</p>
        <button v-if="roomUnavailable" class="secondary" @click="exit">{{ $t('Back to Live') }}</button>
        <button v-else class="primary" @click="connect">{{ $t('Try again') }}</button>
      </template>
    </section>
    <button v-if="busy && !currentRoom" class="text-button" @click="cancel">{{ $t('Cancel') }}</button>
  </main>
</template>

<style scoped>
.community.presenting.video-room {
  position: static;
  isolation: auto;
  background: transparent;
  gap: 0;
  padding: 12px 20px max(32px, var(--safe-bottom));
}
.presenting.video-room::before {
  background: linear-gradient(#090419bd, #09041900 32%, #0e072c00 46%, #0e072c6e 65%, #0a051ef5);
}
.presenting .stream-audio {
  width: 54px;
  height: 54px;
  background: #332942cc;
  border: 1px solid #ffffff26;
}
.presenting .stream-audio.silent {
  background: #64345de6;
}
.mirrored {
  transform: scaleX(-1);
}
.live-viewers {
  width: min(327px, calc(100vw - 2 * var(--inset)));
  border: 1px solid #64496f;
  border-radius: 24px;
  background: #261d35;
  padding: 20px;
  color: #fff;
  text-align: start;
  box-shadow: none;
}
.live-viewers::backdrop {
  background: #090419ab;
  backdrop-filter: none;
}
.live-viewers header {
  position: sticky;
  top: -20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: -20px;
  padding-top: 20px;
  z-index: 1;
  background: #261d35;
}
.viewer-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 64px;
}
.viewer-row .face-icon {
  width: 36px;
  height: 36px;
}
.viewer-row bdi {
  font-size: 15px;
  font-weight: 700;
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.viewer-row button {
  border-radius: 16px;
  min-height: 44px;
  font-size: 13px;
  background: #ffffff0f;
}
.moderate {
  min-width: 51px;
  max-width: 38%;
  padding: 4px 8px;
}
@container (max-width: 355px) {
  .community.presenting.video-room {
    padding-inline: 14px;
  }
  .live-viewers {
    padding-inline: 14px;
  }
}
</style>
