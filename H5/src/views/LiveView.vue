<script setup>
import { computed, inject, nextTick, onActivated, onBeforeUnmount, onDeactivated, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, user } from '../services/api.js'
import { native } from '../services/native.js'
import { liveDuration, openLiveCamera, pendingBroadcast, useLiveClock } from '../services/stream.js'
import { useTask } from '../services/task.js'
import EndLiveDialog from '../components/EndLiveDialog.vue'
import LoadState from '../components/LoadState.vue'
import LiveCarousel from '../components/LiveCarousel.vue'
import MediaImage from '../components/MediaImage.vue'
import PlazaCampfire from '../components/PlazaCampfire.vue'

const router = useRouter()
const route = useRoute()
const rooms = ref([])
const loaded = ref(false)
const returning = inject('returning')
const updates = inject('pageUpdates')
const endDialog = ref()
const pausedRoom = computed(() => rooms.value.find(room =>
  room.hostId === user.value?.id && !room.videoLive && room.offlineUntil
))
const remaining = useLiveClock(pausedRoom, true)
const { busy, problem, run, cancel } = useTask()
const { busy: acting, problem: actionProblem, run: perform, cancel: cancelAction } = useTask()
const showToast = inject('showToast')

watch(updates.room, change => {
  if (!change) return
  if (change.syncOnReturn) return load()
  const index = rooms.value.findIndex(room => room.id === change.id)
  if (change.ended && index >= 0) rooms.value.splice(index, 1)
  if (change.ended) return
  if (index >= 0) Object.assign(rooms.value[index], change)
  else if (change.coverId) rooms.value.unshift(change)
})
function load() {
  if (acting.value || route.name !== 'live') return
  run(async signal => {
    const result = await api('live', { signal })
    if (signal.aborted) return
    rooms.value = result
    loaded.value = true
  })
}
watch(remaining, seconds => {
  if (seconds === 0) load()
})
watch(pausedRoom, room => {
  if (!room) endDialog.value?.close()
})

// 必须先拿到摄像头再恢复同一房间。未完成页面移交时，主动归还媒体并通知服务端。
async function resume() {
  if (!pausedRoom.value || acting.value) return
  cancel()
  const id = pausedRoom.value.id
  const visitId = crypto.randomUUID()
  await perform(async signal => {
    const source = await openLiveCamera(signal)
    if (!source) return
    let resumed = false
    let transferred = false
    try {
      const result = await api('live/' + id + '/control', { body: { action: 'resume', visitId }, signal })
      resumed = result?.id === id && !!result.videoLive
      if (signal.aborted) return
      if (!resumed || !source.active || (native && document.hidden)) throw { code: 'STREAM_UNAVAILABLE' }
      pendingBroadcast.value = { id, source, visitId }
      await router.push({ name: 'host', query: { resume: id } })
      await nextTick()
      transferred = !pendingBroadcast.value
    } finally {
      if (!transferred) {
        if (pendingBroadcast.value?.source === source) pendingBroadcast.value = null
        for (const track of source.getTracks()) track.stop()
        if (resumed) api('live/' + id + '/control', { body: { action: 'leave', broadcasting: true, visitId } }).catch(() => {})
      }
    }
  })
  if (actionProblem.value) {
    showToast(actionProblem.value)
    load()
  }
}
function end() {
  if (!pausedRoom.value || acting.value) return
  cancel()
  const { id, offlineUntil } = pausedRoom.value
  perform(async signal => {
    try {
      await api('live/' + id + '/control', { body: { action: 'end', offlineUntil }, signal })
    } catch (error) {
      if (error.status !== 410) throw error
    }
    if (signal.aborted) return
    updates.room.value = { id, ended: true }
    endDialog.value?.close()
  })
}
function visibility() {
  if (native && document.hidden) cancelAction()
  else if (pausedRoom.value) load()
}
// 返回列表时保留刚浏览的房间位置，离开后停止轮询。
let timer
onActivated(() => {
  if (!returning.value || !loaded.value || updates.room.value?.syncOnReturn) load()
  timer = setInterval(load, 10000)
  document.addEventListener('visibilitychange', visibility)
})
function leave() {
  clearInterval(timer)
  document.removeEventListener('visibilitychange', visibility)
  endDialog.value?.close()
}
onDeactivated(leave)
onBeforeUnmount(leave)
</script>
<template>
  <main class="page live">
    <header class="toolbar">
      <h1>{{ $t('Live') }}</h1>
      <RouterLink v-if="rooms.length && !pausedRoom" class="icon" to="/host" :aria-label="$t('Go live')"
        ><img src="/assets/go-live.svg" alt=""
      /></RouterLink>
    </header>
    <LoadState :problem="problem" :busy="busy && !loaded" @retry="load" />
    <section v-if="pausedRoom" class="live-panel paused-live">
      <div class="paused-cover">
        <MediaImage :id="pausedRoom.coverId" size="card" :alt="pausedRoom.title" />
      </div>
      <small>{{ $t('Offline') }}</small>
      <h2 dir="auto">{{ pausedRoom.title }}</h2>
      <b>{{ $t('Ends in {time}').replace('{time}', liveDuration(remaining, true)) }}</b>
      <button class="primary resume-live" :disabled="acting || remaining === 0" @click="resume">
        <span v-if="acting" class="spinner"></span>{{ $t('Resume live') }}
      </button>
      <button class="text-button end-live" :disabled="acting" @click="actionProblem = ''; endDialog.open()">
        {{ $t('End live') }}
      </button>
      <EndLiveDialog ref="endDialog" :busy="acting" :problem="actionProblem" @end="end" />
    </section>
    <LiveCarousel v-else-if="rooms.length" :rooms="rooms" />
    <section v-else-if="loaded && !problem" class="live-panel empty-live">
      <div class="live-orbit" aria-hidden="true">
        <img src="/assets/live/empty-camera.svg" alt="" />
        <img src="/assets/live/empty-sparkles.svg" alt="" />
        <img src="/assets/live/empty-moon.svg" alt="" />
      </div>
      <h2>{{ $t('No one’s live yet') }}</h2>
      <RouterLink class="primary" to="/host">
        <img src="/assets/live/start.svg" alt="" />{{ $t('Go live') }}
      </RouterLink>
    </section>
    <RouterLink class="plaza" to="/world">
      <span class="plaza-copy">
        <b>{{ $t('World plaza') }}</b>
        <small>{{ $t('Messages for everyone') }}<img src="/assets/audio.svg" alt="" /></small>
      </span>
      <span class="plaza-art" aria-hidden="true"><PlazaCampfire compact /></span>
      <img src="/assets/chevron.svg" alt="" />
    </RouterLink>
  </main>
</template>

<style scoped>
.live-panel {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1 0 auto;
  margin-block: 12px 20px;
  padding: 16px;
  border-radius: 24px;
  overflow: hidden;
  color: #fff;
  text-align: center;
}
.live-panel h2 {
  font-size: 23px;
  line-height: 30px;
  letter-spacing: -0.46px;
  max-width: 100%;
}
.live-panel .primary {
  gap: 10px;
  background: linear-gradient(102deg, #ff70d1, #c46afa 55%, #ffbf59);
}
.empty-live {
  background: radial-gradient(65.8% 67.6% at 50% 32.4%, #493063, #38264e 28.5%, #261b39 57%, #1d162d);
}
.live-orbit,
.live-orbit::before {
  border: 1px solid #edbbff42;
  border-radius: 50%;
}
.live-orbit {
  position: relative;
  display: grid;
  place-items: center;
  width: 180px;
  height: 180px;
  margin-bottom: 20px;
}
.live-orbit::before {
  content: '';
  position: absolute;
  inset: 19px;
  background: #efb7fa0d;
}
.live-orbit img:first-child {
  transform: rotate(-10deg);
}
.live-orbit img + img {
  position: absolute;
  right: 30px;
  top: 19px;
}
.live-orbit img:last-child {
  inset: auto auto 20px 7px;
}
.empty-live .primary {
  width: auto;
  min-width: 132px;
  min-height: 48px;
  margin-top: 22px;
}
.paused-live {
  background: #1d162d;
}
.paused-cover,
.paused-cover::after {
  position: absolute;
  inset: 0;
  z-index: -1;
  display: grid;
  grid-template: 100% / 100%;
  place-items: center;
}
.paused-cover::after {
  content: '';
  z-index: 1;
  background: linear-gradient(#120c1d54, #100b1adb);
  pointer-events: none;
}
.paused-cover :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.paused-live small {
  background: #282134db;
  border-radius: 8px;
  padding: 0 9px;
  line-height: 24px;
  font-weight: bold;
  font-size: 12px;
  margin-bottom: 14px;
}
.paused-live h2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.paused-live b {
  font-size: 22px;
  line-height: 33px;
  font-weight: 600;
  margin-block: 12px 20px;
  font-variant-numeric: tabular-nums;
}
.paused-live button {
  width: min(236px, 100%);
}
.paused-live .end-live {
  color: #fff;
  font-weight: 400;
  margin-top: 10px;
}
@container (max-height: 660px) {
  .live-orbit {
    zoom: 0.74;
    margin-bottom: 10px;
  }
  .empty-live .primary {
    margin-top: 12px;
  }
  .live-panel {
    padding-block: 8px;
  }
}
</style>
