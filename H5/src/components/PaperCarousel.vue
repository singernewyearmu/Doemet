<script setup>
import { computed, onBeforeUnmount, onDeactivated, onMounted, ref } from 'vue'
import { papers } from '../services/content.js'
import { lang } from '../services/language.js'
import Postcard from './Postcard.vue'

const props = defineProps({ body: String, locked: Boolean, autoplay: Boolean, busy: Boolean, problem: String })
const paper = defineModel({ type: String, required: true })
const emit = defineEmits(['close', 'apply'])
const keys = Object.keys(papers)
const index = computed(() => keys.indexOf(paper.value))
const direction = computed(() => lang.value === 'ar' ? -1 : 1)
const track = ref()
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const playing = ref(props.autoplay && !reduced.matches)
const moving = ref(false)
const offset = ref(0)
let timer
let pointer
let animations = []
let closed = false

// 两侧各保留一张候选和一张补位，首尾衔接时不需要把卡片横穿整个画面。
const slides = computed(() => [0, -1, 1, -2, 2].map(step => ({
  step,
  item: { paper: keys[(index.value + step + keys.length) % keys.length], body: props.body }
})))
function position(step, progress) {
  const distance = step - progress
  const amount = Math.min(1, Math.abs(distance))
  const x = distance * direction.value
  return {
    transform: `translate3d(calc(${x * 100}% + ${x * 4}px), 0, 0) scale(${1 - amount * 0.05})`,
    opacity: 1 - amount * 0.34
  }
}
function pause() {
  playing.value = false
  clearTimeout(timer)
}
function schedule() {
  clearTimeout(timer)
  if (!playing.value || document.hidden || closed || moving.value || pointer) return
  timer = setTimeout(() => settle(1), 4200)
}
async function settle(step) {
  if (moving.value || closed) return
  moving.value = true
  const start = offset.value
  const distance = Math.abs(step - start)
  if (!reduced.matches && distance > 0.001) {
    const duration = Math.min(420, 185 + distance * 215)
    const run = slides.value.map((slide, i) => track.value.children[i].animate(
      [position(slide.step, start), position(slide.step, step)],
      { duration, easing: 'cubic-bezier(.2,.82,.22,1)', fill: 'forwards' }
    ))
    animations = run
    await Promise.allSettled(run.map(animation => animation.finished))
    if (closed || animations !== run) return
    for (const animation of animations) animation.cancel()
    animations = []
  }
  if (step) paper.value = keys[(index.value + step + keys.length) % keys.length]
  offset.value = 0
  moving.value = false
  schedule()
}
function select(step) {
  if (props.busy) return
  pause()
  if (!pointer) settle(step)
}
function startDrag(event) {
  if (props.busy || pointer || !event.isPrimary || event.button !== 0) return
  pause()
  const width = track.value.clientWidth + 4
  if (moving.value) {
    // 自动播放或吸附中途按下时，从手指碰到的画面接管位移。
    const center = track.value.getBoundingClientRect()
    const card = track.value.firstElementChild.getBoundingClientRect()
    offset.value = ((center.left + center.right - card.left - card.right) / 2) * direction.value / width
    for (const animation of animations) animation.cancel()
    animations = []
    moving.value = false
  }
  track.value.setPointerCapture(event.pointerId)
  pointer = {
    id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp,
    lastX: event.clientX, speed: 0, active: false, width, start: offset.value
  }
}
function drag(event) {
  if (!pointer || event.pointerId !== pointer.id) return
  const dx = event.clientX - pointer.x
  const dy = event.clientY - pointer.y
  if (!pointer.active) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return
    if (Math.abs(dy) >= Math.abs(dx)) {
      pointer = null
      return settle(Math.round(offset.value))
    }
    pointer.active = true
  }
  const elapsed = event.timeStamp - pointer.time
  if (elapsed > 0) pointer.speed = (pointer.lastX - event.clientX) * direction.value / elapsed
  pointer.lastX = event.clientX
  pointer.time = event.timeStamp
  offset.value = Math.max(-1, Math.min(1, pointer.start - dx * direction.value / pointer.width))
}
function finishDrag(event) {
  if (!pointer || event.pointerId !== pointer.id) return
  if (event.type === 'lostpointercapture' && event.target !== track.value) return
  const gesture = pointer
  pointer = null
  if (!gesture.active) return settle(Math.round(gesture.start))
  if (event.type !== 'pointerup') return settle(0)
  const speed = event.timeStamp - gesture.time < 100 ? gesture.speed : 0
  const flick = Math.abs(speed) > 0.48 && Math.abs(offset.value) > 0.05
  if (flick) return settle(speed * offset.value > 0 ? Math.sign(speed) : 0)
  settle(Math.abs(offset.value) >= 0.24 ? Math.sign(offset.value) : 0)
}
function interrupt() {
  pointer = null
  offset.value = 0
  for (const animation of animations) animation.finish()
  if (reduced.matches) pause()
  schedule()
}
onMounted(() => {
  reduced.addEventListener('change', interrupt)
  document.addEventListener('visibilitychange', interrupt)
  window.addEventListener('blur', interrupt)
  schedule()
})
onDeactivated(pause)
onBeforeUnmount(() => {
  closed = true
  pause()
  for (const animation of animations) animation.cancel()
  reduced.removeEventListener('change', interrupt)
  document.removeEventListener('visibilitychange', interrupt)
  window.removeEventListener('blur', interrupt)
})
</script>

<template>
  <header class="page-header">
    <button class="icon" :aria-label="$t('Back')" @click="emit('close')">
      <img src="/assets/back.svg" alt="" />
    </button>
    <h1>{{ $t('Letter paper') }}</h1>
  </header>
  <div class="paper-stage">
    <div
      ref="track"
      class="paper-track"
      @pointerdown="startDrag"
      @pointermove="drag"
      @pointerup="finishDrag"
      @pointercancel="finishDrag"
      @lostpointercapture="finishDrag"
      @keydown.left.prevent="select(-direction)"
      @keydown.right.prevent="select(direction)"
      @focusin="pause"
    >
      <div
        v-for="slide in slides" :key="slide.step"
        class="paper-slide" :class="{ 'paper-peek': slide.step !== 0 }"
        :style="position(slide.step, offset)" :inert="slide.step !== 0"
        :aria-hidden="slide.step !== 0"
      >
        <Postcard :item="slide.item" />
      </div>
    </div>
  </div>
  <div class="paper-choice">
    <button class="icon" :aria-label="$t('Previous paper')" @click="select(-1)">‹</button>
    <div :aria-live="playing ? 'off' : 'polite'">
      <b>{{ $t(papers[paper]) }}</b>
      <small v-if="paper === 'classic'">{{ $t('Free') }}</small>
      <small v-else>{{ $t(locked ? 'One-time unlock' : 'Owned') }}</small>
    </div>
    <button class="icon" :aria-label="$t('Next paper')" @click="select(1)">›</button>
  </div>
  <div class="paper-dots" aria-hidden="true">
    <i v-for="key in keys" :key="key" :class="{ current: key === paper }"></i>
  </div>
  <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
  <button class="primary" :disabled="busy || moving || offset !== 0" :aria-busy="busy"
    @pointerdown="pause" @focus="pause" @click="pause(); emit('apply')">
    <span v-if="busy" class="spinner" aria-hidden="true"></span>
    <slot />
  </button>
</template>
