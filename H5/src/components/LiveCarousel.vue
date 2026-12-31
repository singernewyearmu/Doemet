<script setup>
import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from 'vue'
import MediaImage from './MediaImage.vue'
import { roomStatus } from '../services/stream.js'

const props = defineProps({ rooms: { type: Array, required: true } })
const track = ref()
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const firstId = ref(null)
const loadedCount = ref(2)
const cards = computed(() => {
  const start = props.rooms.findIndex(room => room.id === firstId.value)
  if (start <= 0) return props.rooms
  return [...props.rooms.slice(start), ...props.rooms.slice(0, start)]
})
let active = true
let timer
let pointer
let touching = false

// 按可见位置确定当前房间，兼容阿拉伯语的负向滚动和首尾留白。
function currentIndex() {
  const list = track.value
  const step = Math.abs(list.children[1].offsetLeft - list.children[0].offsetLeft)
  if (!step) return 0
  return Math.min(list.children.length - 1, Math.round(Math.abs(list.scrollLeft) / step))
}

function align(card, smooth) {
  const list = track.value
  const bounds = list.getBoundingClientRect()
  const rect = card.getBoundingClientRect()
  const distance = (rect.left + rect.right - bounds.left - bounds.right) / 2
  const left = list.scrollLeft + distance
  if (smooth) list.scrollTo({ left, behavior: 'smooth' })
  else list.scrollLeft = left
}

// 首次只请求当前和下一张封面。滚动到新房间时提前加载它后面的一张。
function scrolled() {
  if (track.value?.children.length > 1) {
    loadedCount.value = Math.max(loadedCount.value, currentIndex() + 2)
  }
  schedule()
}

function schedule() {
  clearTimeout(timer)
  if (!active || pointer || touching || reduced.matches || document.hidden || cards.value.length < 2) return
  if (track.value?.querySelector(':focus-visible')) return
  timer = setTimeout(advance, 4200)
}

async function advance() {
  const list = track.value
  if (!list?.isConnected || !active || document.hidden || cards.value.length < 2) return
  let index = currentIndex()
  const candidate = list.children[(index + 1) % list.children.length]
  if (candidate.querySelector('.spinner')) return schedule()
  // 把已看过的卡片移到队尾，保留当前卡和上一张。复用原节点，封面无需重新请求。
  if (index > 1 && index >= cards.value.length - 2) {
    firstId.value = cards.value[index - 1].id
    await nextTick()
    if (!active || list.children.length < 2) return
    index = 1
    align(list.children[index], false)
  }
  align(candidate, true)
  schedule()
}

// 触屏使用系统惯性和滚动吸附。桌面鼠标拖动时才捕获指针，轻点仍进入房间。
function start(event) {
  if (!event.isPrimary || event.button !== 0) return
  clearTimeout(timer)
  pointer = { id: event.pointerId, x: event.clientX, left: track.value.scrollLeft, dragging: false }
}
function move(event) {
  if (event.pointerType !== 'mouse' || pointer?.id !== event.pointerId) return
  const dx = event.clientX - pointer.x
  const list = track.value
  if (!pointer.dragging) {
    if (Math.abs(dx) < 6 || cards.value.length < 2) return
    list.setPointerCapture(event.pointerId)
    list.classList.add('dragging')
    pointer.dragging = true
  }
  list.scrollLeft = pointer.left - dx
}
function finish(event) {
  if (!pointer || pointer.id !== event.pointerId) return
  if (event.type === 'pointerleave' && pointer.dragging) return
  const list = track.value
  const dragging = pointer.dragging
  pointer = null
  if (dragging) {
    list.classList.remove('dragging')
    if (cards.value.length > 1) align(list.children[currentIndex()], !reduced.matches)
  }
  schedule()
}

// 系统接管惯性滚动时会提前派发 pointercancel，手指真正离屏才恢复计时。
function touch(event) {
  touching = event.touches.length > 0
  schedule()
}

// 轮询返回相同房间时不影响播放。新增或关闭房间时按原房间标识恢复位置。
watch(() => props.rooms.map(room => room.id).join(','), async () => {
  const list = track.value
  const previous = list.children.length > 1 ? currentIndex() : 0
  const id = list.children[previous]?.dataset.room
  await nextTick()
  if (!active || !list.isConnected || !list.children.length) return
  const index = cards.value.findIndex(room => String(room.id) === id)
  const target = index < 0 ? Math.min(previous, list.children.length - 1) : index
  align(list.children[target], false)
  schedule()
})

function resetInteraction() {
  touching = false
  pointer = null
  track.value?.classList.remove('dragging')
  schedule()
}
function stop() {
  active = false
  resetInteraction()
}
onMounted(() => {
  document.addEventListener('visibilitychange', resetInteraction)
  reduced.addEventListener('change', schedule)
  schedule()
})
onActivated(() => {
  active = true
  schedule()
})
onDeactivated(stop)
onBeforeUnmount(() => {
  stop()
  document.removeEventListener('visibilitychange', resetInteraction)
  reduced.removeEventListener('change', schedule)
})
</script>

<template>
  <div
    ref="track" class="live-covers"
    @touchstart.passive="touch" @touchend.passive="touch" @touchcancel.passive="touch"
    @scroll.passive="scrolled" @wheel.passive="schedule"
    @pointerdown="start" @pointermove="move" @pointerup="finish"
    @pointercancel="finish" @lostpointercapture="finish" @pointerleave="finish"
    @focusin="schedule" @focusout="schedule"
  >
    <RouterLink
      v-for="(room, index) in cards"
      :key="room.id"
      :data-room="room.id"
      :to="'/room/' + room.id"
      :aria-description="[$t(roomStatus(room)), room.title].join(' · ')"
    >
      <span v-if="index >= loadedCount" class="spinner" aria-hidden="true"></span>
      <MediaImage v-else-if="room.coverId || room.avatarId" size="card" :id="room.coverId || room.avatarId" />
      <img v-else src="/art/05-scene-backgrounds/community-campfire.webp" alt="" />
      <small class="live-status" :class="{ online: roomStatus(room) === 'Live' }">{{ $t(roomStatus(room)) }}</small>
      <div class="live-caption">
        <bdi>{{ room.displayName }}</bdi>
        <img src="/assets/room-arrow.svg" alt="" />
      </div>
    </RouterLink>
  </div>
</template>

<style scoped>
.live-status {
  padding: 0 8px;
  border-radius: 8px;
  font-size: 12px;
  line-height: 24px;
  font-weight: 700;
  letter-spacing: normal;
  background: #282134db;
}
.live-status.online {
  background: #db216a;
}
</style>
