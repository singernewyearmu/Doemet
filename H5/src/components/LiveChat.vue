<script setup>
import { computed, nextTick, onActivated, onDeactivated, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storagePrefix, user } from '../services/api.js'
import { lengthOf } from '../services/content.js'
import { lang } from '../services/language.js'
import { roomStatus, liveDuration, useLiveClock } from '../services/stream.js'
import MediaImage from './MediaImage.vue'
import SafetyMenu from './SafetyMenu.vue'

const props = defineProps({
  room: Object,
  onAir: Boolean,
  presenting: Boolean,
  viewerCount: Number,
  playing: Boolean,
  messages: Array,
  loaded: Boolean,
  busy: Boolean,
  muted: Boolean,
  problem: String,
  network: String
})
const emit = defineEmits(['leave', 'end', 'manage', 'message', 'send', 'retry', 'cancel', 'pause', 'switch-camera'])
const text = defineModel({ type: String, required: true })
const owner = computed(() => props.room.hostId === user.value?.id)
const watching = computed(() => props.onAir && !props.presenting)
const elapsed = useLiveClock(computed(() => props.presenting ? props.room : null))
const commentsHidden = ref(false)
const heartId = ref('')
const views = computed(() => {
  const count = props.room.viewCount
  if (!Number.isSafeInteger(count) || count < 0) return '—'
  return new Intl.NumberFormat(lang.value).format(count)
})
// 仅在当前标签页保留未发内容，查看个人资料再返回时按账号与房间恢复。
const draftKey = storagePrefix + 'room.' + user.value.id + '.' + props.room.id
onMounted(() => {
  try {
    if (!text.value) text.value = sessionStorage.getItem(draftKey) || ''
    sessionStorage.removeItem(draftKey)
  } catch {
    // 隐私浏览模式只保留当前输入。
  }
})
const feed = ref()
const shown = ref(0)
const following = ref(true)
const visible = computed(() => props.messages.slice(0, shown.value))
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
let timer
let resize
let started = false
let closed = false

function bottom() {
  if (feed.value && following.value && !commentsHidden.value) feed.value.scrollTop = feed.value.scrollHeight
}
function toggleComments() {
  commentsHidden.value = !commentsHidden.value
  if (!commentsHidden.value) nextTick(bottom)
}
function latest() {
  clearTimeout(timer)
  shown.value = props.messages.length
  following.value = true
  nextTick(bottom)
}
function scroll() {
  const list = feed.value
  if (!list || closed || commentsHidden.value) return
  following.value = list.scrollHeight - list.scrollTop - list.clientHeight < 32
}
// 后台轮询会返回完整列表，仅首次进房播放历史。长记录缩短间隔，避免等待过久。
function reveal() {
  if (closed || shown.value >= props.messages.length) return
  shown.value++
  nextTick(bottom)
  if (shown.value < props.messages.length) {
    timer = setTimeout(reveal, Math.min(560, 7200 / props.messages.length))
  }
}
watch(
  [() => props.loaded, () => props.messages],
  ([loaded, list], [, previous] = []) => {
    if (!loaded) return
    if (!started) {
      started = true
      if (reduced.matches || !list.length) latest()
      else reveal()
      return
    }
    if (list.length === previous?.length && list.every((item, i) => item.id === previous[i].id)) return
    // 撤下的内容立即消失。新消息到达时结束回放，用户上翻查看时不强制滚到底部。
    clearTimeout(timer)
    shown.value = list.length
    const last = list.at(-1)
    if (last?.authorId === user.value?.id && last.id !== previous?.at(-1)?.id) {
      following.value = true
      // 只为服务器已确认的新爱心播放反馈，首次回放和重复轮询不触发。
      if (last.body === '💗' && !props.presenting && !reduced.matches) heartId.value = last.id
    }
    nextTick(bottom)
  },
  { immediate: true }
)

onMounted(() => {
  resize = new ResizeObserver(bottom)
  resize.observe(feed.value)
  reduced.addEventListener('change', latest)
})
onDeactivated(() => {
  clearTimeout(timer)
  resize?.disconnect()
  closed = true
})
onActivated(() => {
  if (!closed) return
  closed = false
  resize?.observe(feed.value)
  // 从头像资料返回时继续未完成的回放，保留手动上翻的位置。
  if (shown.value >= props.messages.length) return
  if (reduced.matches) latest()
  else timer = setTimeout(reveal, Math.min(560, 7200 / props.messages.length))
})
onBeforeUnmount(() => {
  if (text.value && user.value) {
    try {
      sessionStorage.setItem(draftKey, text.value)
    } catch {
      // 不阻止用户离开房间。
    }
  }
  closed = true
  clearTimeout(timer)
  resize?.disconnect()
  reduced.removeEventListener('change', latest)
})
function send(event) {
  if (event?.isComposing || props.muted || props.busy || !text.value.trim() || lengthOf(text.value) > 500)
    return
  emit('send')
}
</script>

<template>
  <div v-if="room.coverId && !onAir" class="room-cover"><MediaImage :id="room.coverId" preview="card" :alt="room.title" /></div>
  <template v-if="presenting">
    <header class="broadcast-header">
      <div class="broadcast-clock">
        <b>{{ $t('LIVE') }}</b><bdi dir="ltr">{{ liveDuration(elapsed) }}</bdi>
      </div>
      <button class="room-count" :aria-label="$t('Manage viewers')" @click="emit('manage')">
        <img src="/assets/live/eye.svg" alt="" /><bdi>{{ viewerCount.toLocaleString(lang) }}</bdi>
      </button>
      <button class="end-live" :disabled="busy" @click="emit('end')">{{ $t('End') }}</button>
    </header>
    <h1 class="broadcast-title"><bdi>{{ room.title }}</bdi></h1>
  </template>
  <header v-else class="room-head">
    <button data-page-back class="icon" :aria-label="$t('Back')" @click="emit('leave')">
      <img src="/assets/room-back.svg" alt="" />
    </button>
    <RouterLink class="room-owner" :to="'/person/' + room.hostId" :aria-description="room.title">
      <span class="face-icon"
        ><MediaImage size="thumb" v-if="room.avatarId" :id="room.avatarId" /><span v-else>{{
          room.displayName?.[0]
        }}</span></span
      >
      <span class="room-name">
        <bdi>{{ room.displayName }}</bdi>
        <small v-if="!onAir || playing">{{ $t(roomStatus(room)) }}</small>
        <small v-else class="connecting">{{ $t('Connecting') }}</small>
      </span>
    </RouterLink>
    <span class="room-count" :aria-label="$t('Views') + ' ' + views"
      ><img src="/assets/room-eye.svg" alt="" /><bdi>{{ views }}</bdi></span
    >
    <button v-if="owner && !onAir" class="icon" :aria-label="$t('Manage room')" @click="emit('manage')">
      <img src="/assets/room-menu.svg" alt="" />
    </button>
    <SafetyMenu
      v-else-if="!owner"
      room-menu
      :peer="room.hostId"
      :name="room.displayName"
      kind="live"
      :target="room.id"
      @blocked="emit('leave')"
    />
  </header>
  <div v-if="!presenting" class="room-subhead">
    <h2 v-if="!watching || commentsHidden || !playing" class="room-topic" dir="auto">{{ room.title }}</h2>
    <slot v-if="watching" name="audio" />
  </div>
  <p v-if="watching && !playing" class="stream-wait" role="status">
    <span class="spinner"></span>{{ $t('Connecting to video…') }}
  </p>
  <button
    v-if="!presenting && !owner && (!onAir || playing || commentsHidden)"
    class="viewer-stage"
    :aria-label="$t(commentsHidden ? 'Show comments' : 'Hide comments')"
    :aria-expanded="!commentsHidden"
    @click="toggleComments"
  >
    <span v-if="commentsHidden" class="pill">{{ $t('Show comments') }}</span>
  </button>
  <div v-show="!commentsHidden" class="room-feed" ref="feed" role="log" :aria-label="$t('Room messages')" @scroll="scroll">
    <p class="hint" v-if="!loaded && !network">{{ $t('Loading') }}</p>
    <p class="hint" v-else-if="!presenting && loaded && !messages.length">{{ $t('Be the first to say hello.') }}</p>
    <TransitionGroup v-if="messages.length" appear name="room-line" tag="div" class="room-lines">
      <article v-for="item in visible" :key="item.id" :class="{ mine: item.authorId === user?.id }">
        <component :is="presenting ? 'span' : 'RouterLink'" class="room-author" :to="presenting ? undefined : '/person/' + item.authorId" :aria-label="item.displayName">
          <span class="face-icon"
            ><MediaImage size="thumb" v-if="item.avatarId" :id="item.avatarId" /><span v-else>{{
              item.displayName?.[0]
            }}</span></span
          >
        </component>
        <button @click="emit('message', item.id)">
          <bdi>{{ item.displayName }}</bdi>
          <span dir="auto">{{ item.body }}</span>
        </button>
      </article>
    </TransitionGroup>
  </div>
  <button v-if="!commentsHidden && !following" class="pill room-latest" @click="latest">{{ $t('Latest messages') }} ↓</button>
  <section v-if="!presenting" v-show="!commentsHidden" class="room-composer">
    <button v-if="network" class="error" @click="emit('retry')">
      {{ $t(network) }} · {{ $t('Try again') }}
    </button>
    <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
    <p v-if="muted">{{ $t('You are muted.') }}</p>
    <template v-else>
      <small v-if="lengthOf(text) > 450">{{ lengthOf(text) }} / 500</small>
      <div class="room-input">
        <input
          v-model="text"
          :readonly="busy"
          dir="auto"
          :aria-label="$t('Message')"
          enterkeyhint="send"
          :placeholder="$t('Write a comment...')"
          @keydown.enter="send"
        />
        <button v-if="busy" class="icon" :aria-label="$t('Cancel')" @click="emit('cancel')">
          <img class="line-icon" src="/art/08-ui-icons/x.svg" alt="" />
        </button>
        <button
          v-else
          class="icon"
          :aria-label="$t('Send')"
          :disabled="!text.trim() || lengthOf(text) > 500"
          @pointerdown.prevent
          @click="send"
        >
          <img src="/assets/room-send.svg" alt="" />
        </button>
      </div>
      <button class="icon heart" :aria-label="$t('Send a heart')" :disabled="busy" @click="emit('send', true)">
        <img src="/assets/room-heart.svg" alt="" />
        <img v-if="heartId" :key="heartId" class="sent-heart" src="/assets/room-heart.svg" alt="" @animationend="heartId = ''" />
      </button>
    </template>
  </section>
  <template v-else>
    <button v-if="network" class="error" @click="emit('retry')">{{ $t(network) }} · {{ $t('Try again') }}</button>
    <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
    <div class="broadcast-actions">
      <slot name="audio" />
      <button class="icon switch-camera" :aria-label="$t('Switch camera')" :disabled="busy" @click="emit('switch-camera')">
        <img src="/assets/live/switch.svg" alt="" />
      </button>
      <button class="pause-live" :disabled="busy" @click="emit('pause')">
        <img src="/assets/live/pause.svg" alt="" />{{ $t('Pause & leave') }}
      </button>
    </div>
  </template>
</template>

<style scoped>
.broadcast-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  padding: 0;
  background: transparent;
  font-weight: 600;
}
.broadcast-clock,
.broadcast-header .room-count,
.broadcast-header .end-live {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  border-radius: 22px;
  font-size: 14px;
  font-weight: 600;
  background: #171022cc;
  border: 1px solid #ffffff26;
  gap: 8px;
}
.broadcast-clock {
  min-width: 122px;
  padding: 6px 12px 6px 6px;
  font-variant-numeric: tabular-nums;
}
.broadcast-clock:dir(rtl) {
  padding-inline: 6px 12px;
}
.broadcast-clock b {
  padding-inline: 10px;
  background: #d62567;
  line-height: 30px;
  border-radius: 15px;
  font-size: 12px;
}
.broadcast-header .room-count {
  margin-inline-start: auto;
  min-width: 65px;
  padding-inline: 10px;
}
.broadcast-header .end-live {
  min-width: 58px;
  padding-inline: 10px;
  background: #cb214d;
  border: none;
}
.broadcast-title {
  padding-inline: 4px;
  margin-top: 12px;
  font-size: 19px;
  letter-spacing: -0.38px;
  line-height: 24px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.presenting .room-feed {
  max-height: min(160px, 38cqh);
  padding: 0;
  mask-image: none;
}
.presenting .room-lines {
  gap: 14px;
}
.presenting .room-lines article {
  gap: 12px;
}
.presenting .room-lines .room-author,
.presenting .room-lines .face-icon {
  width: 36px;
}
.presenting .room-lines .face-icon {
  height: 36px;
}
.presenting .room-lines button {
  grid-template-columns: minmax(0, 1fr);
  font-weight: 400;
  line-height: 23px;
  font-size: 15px;
  gap: 0;
}
.presenting .room-lines button bdi {
  font-size: 13px;
  color: #f8e8ff;
  line-height: 20px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.broadcast-actions {
  display: flex;
  margin-top: 24px;
  gap: 12px;
}
.broadcast-actions .switch-camera {
  width: 54px;
  height: 54px;
  border: 1px solid #ffffff26;
  background: #332942cc;
  padding: 0;
}
.pause-live {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 9px;
  padding: 8px;
  border-radius: 18px;
  background: #fff;
  color: #23182c;
  font-size: 15px;
  font-weight: 600;
  flex: 1;
  min-width: 0;
}
@container (max-width: 355px) {
  .broadcast-actions,
  .broadcast-header {
    gap: 6px;
  }
  .broadcast-clock,
  .broadcast-header .room-count {
    min-width: 0;
    gap: 4px;
    padding-inline: 6px;
  }
  .broadcast-clock b {
    padding-inline: 7px;
  }
}
</style>
