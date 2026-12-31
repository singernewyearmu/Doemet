<script setup>
import { ref, reactive, computed, inject, onActivated, onDeactivated, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, user } from '../services/api.js'
import { useTask } from '../services/task.js'
import { useCategorySwipe } from '../services/categorySwipe.js'
import { caption } from '../services/content.js'
import SafetyMenu from '../components/SafetyMenu.vue'
import BrandMark from '../components/BrandMark.vue'
import LoadState from '../components/LoadState.vue'
import MediaImage from '../components/MediaImage.vue'
import MomentDelivery from '../components/MomentDelivery.vue'
import OwnMomentDialog from '../components/OwnMomentDialog.vue'
const route = useRoute()
const router = useRouter()
const returning = inject('returning')
const updates = inject('pageUpdates')
let loaded = false
const scopes = { all: 'Moments', saved: 'Saved', mine: 'Mine' }
const scopeKeys = Object.keys(scopes)
const tabs = ref()
const scope = ref('all')
const index = ref(0)
// 切换分栏复用本次访问已取得的内容。推荐由服务端记录进度，另外两栏各自翻页。
const feeds = reactive({ all: null, saved: null, mine: null })
const entries = computed(() => feeds[scope.value] ?? [])
const favorites = updates.savedMomentIds
const contacts = ref([])
const outgoing = ref([])
const current = computed(() => entries.value[index.value])
const isSaved = computed(() => favorites.value?.includes(current.value?.id) ?? false)
const contactAction = computed(() => {
  const id = current.value?.ownerId
  if (contacts.value.includes(id)) return 'Write'
  if (outgoing.value.includes(id)) return 'Pending'
  if (current.value?.profileOnly) return 'Profile'
  return 'Connect'
})
const { busy, problem, run, cancel } = useTask()
const about = ref(null)
const detail = ref()
const delivery = ref('')
const settledPhoto = ref('')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const showToast = inject('showToast')
const limitMessage = 'You’ve seen all of today’s Moments. Come back tomorrow!'
let resetTimer
let resetDeadline = 0

// 推荐日由服务器决定。页面留在前台时定时换日，后台恢复时再核对一次。
function refreshDay() {
  clearTimeout(resetTimer)
  if (!resetDeadline || route.name !== 'discover' || scope.value !== 'all') return
  const remaining = resetDeadline - Date.now()
  if (remaining > 0 || busy.value || document.hidden) {
    if (!document.hidden) resetTimer = setTimeout(refreshDay, remaining > 0 ? remaining : 1000)
    return
  }
  load()
}

function setRecommendations(items) {
  if (!Array.isArray(items) || items.some(item => !item?.id)) throw new Error('Invalid Moments response')
  feeds.all = items
  index.value = 0
  const first = items[0]
  resetDeadline = first ? Date.now() + first.resetsAt - first.serverNow : 0
  refreshDay()
}

function leave() {
  clearTimeout(resetTimer)
  document.removeEventListener('visibilitychange', refreshDay)
  finishDelivery()
}
// 首次有推荐可看时才播放。保留页面实例，返回资料或切换底栏不重复入场。
let introduced = false
function finishDelivery() {
  delivery.value = ''
}
onDeactivated(leave)
onBeforeUnmount(leave)
watch(updates.contact, change => {
  if (!change) return
  const { person, connected, request } = change
  contacts.value = contacts.value.filter(id => id !== person.id)
  outgoing.value = outgoing.value.filter(id => id !== person.id)
  if (connected) contacts.value.push(person.id)
  if (request?.senderId === user.value?.id && request.status === 'pending') outgoing.value.push(person.id)
})

function changeScope(key) {
  if (key === scope.value || (busy.value && current.value)) return
  router.replace({ name: 'discover', query: key === 'all' ? {} : { scope: key } })
}

const { startSwipe, moveSwipe, finishSwipe, guardClick } = useCategorySwipe({
  tabs,
  keys: scopeKeys,
  selected: scope,
  select: changeScope,
  panels: ':scope > :is(.moment-stage, .moment-actions, .moments-empty)',
  disabled: () => busy.value && current.value
})

function load() {
  clearTimeout(resetTimer)
  finishDelivery()
  cancel()
  const target = scope.value === 'mine' && typeof route.query.post === 'string' ? route.query.post : ''
  if (target && current.value?.id !== target) {
    // 新动态加载期间不显示上一次浏览的旧卡片。
    feeds.mine = null
    index.value = 0
    loaded = false
  }
  run(async (signal) => {
    const savedRequest = api('discover?scope=saved', { signal })
    const [saved, items, friends, requests] = await Promise.all([
      savedRequest,
      scope.value === 'saved' ? savedRequest : api('discover?scope=' + scope.value, { signal }),
      api('users/me/friends', { signal }),
      api('users/me/requests', { signal })
    ])
    if (signal.aborted) return
    // 按发布回执定位。列表暂未包含新动态时，只补取本人这一条。
    if (target && !items.some(item => item.id === target)) {
      const published = await api('discover/' + encodeURIComponent(target), { signal })
      if (signal.aborted) return
      if (published.id !== target || published.ownerId !== user.value.id) {
        problem.value = 'This item is no longer available.'
        return
      }
      items.unshift(published)
    }
    contacts.value = friends.map((friend) => friend.id)
    outgoing.value = requests
      .filter((item) => item.senderId === user.value?.id && item.status === 'pending')
      .map((item) => item.recipientId)
    feeds.saved = saved
    favorites.value = saved.map((entry) => entry.id)
    loaded = true
    if (scope.value === 'all') setRecommendations(items)
    if (scope.value === 'mine') feeds.mine = items
    if (target) index.value = items.findIndex(item => item.id === target)
    if (index.value >= items.length) index.value = 0
    if (!introduced && scope.value === 'all' && current.value) {
      introduced = true
      if (!reducedMotion.matches) delivery.value = 'arrival'
    }
  })
}
function updateScope(reuse = false) {
  if (route.name !== 'discover') return
  const next = scopeKeys.includes(route.query.scope) ? route.query.scope : 'all'
  if (scope.value !== next) {
    if (!loaded) feeds[scope.value] = null
    finishDelivery()
    cancel()
    problem.value = ''
    scope.value = next
    index.value = 0
    settledPhoto.value = ''
    loaded = !!feeds[next]
    if (reuse && loaded && !route.query.post) return refreshDay()
    if (reuse && next === 'mine' && feeds.saved && !route.query.post) {
      return run(async signal => {
        const mine = await api('discover?scope=mine', { signal })
        if (signal.aborted) return
        feeds.mine = mine
        loaded = true
      })
    }
  }
  load()
}
// 仅处理当前页内的筛选切换，详情页的查询参数不应触发请求。
watch(() => route.name === 'discover' ? route.fullPath : '', (to, from) => {
  if (to && from) updateScope(true)
})
onActivated(() => {
  document.addEventListener('visibilitychange', refreshDay)
  if (returning.value && loaded && scope.value === (route.query.scope || 'all')) return refreshDay()
  for (const key of scopeKeys) {
    if (key !== scope.value && key !== 'saved') feeds[key] = null
  }
  updateScope()
})
function removeFromFeed(key, id) {
  const items = feeds[key]
  if (!items) return
  const position = items.findIndex(item => item.id === id)
  if (position === -1) return
  items.splice(position, 1)
  if (key !== scope.value) return
  if (position < index.value) index.value--
  if (index.value >= items.length) index.value = 0
}
watch(updates.deletedMomentId, id => {
  removeFromFeed('mine', id)
  removeFromFeed('saved', id)
})
watch(updates.changedMoment, item => {
  if (!item || item.ownerId !== user.value?.id) return
  const mine = feeds.mine?.find(post => post.id === item.id)
  if (mine) Object.assign(mine, item)
  if (!item.saved) return removeFromFeed('saved', item.id)
  const saved = feeds.saved?.find(post => post.id === item.id)
  if (saved) Object.assign(saved, item)
  else feeds.saved?.unshift(item)
})
function toggleFavorite() {
  const item = current.value
  const remove = isSaved.value
  run(async (signal) => {
    await api('discover/' + item.id + '/favorite', { method: remove ? 'DELETE' : 'PUT', signal })
    if (signal.aborted) return
    if (remove) {
      favorites.value = favorites.value.filter((id) => id !== item.id)
      removeFromFeed('saved', item.id)
    } else {
      favorites.value = [...favorites.value, item.id]
      feeds.saved.unshift(item)
    }
  })
}
function openMoment() {
  if (busy.value || delivery.value || !current.value) return
  if (current.value.ownerId === user.value.id) return detail.value.open(current.value)
  router.push('/person/' + current.value.ownerId)
}
function connect() {
  if (contactAction.value === 'Write') {
    router.push({ path: '/write', query: { to: current.value.ownerId } })
    return
  }
  openMoment()
}
function lastRecommendation(item, count) {
  if (Number.isInteger(item.dailyPosition) && Number.isInteger(item.dailyTotal)) {
    return item.dailyPosition >= item.dailyTotal
  }
  return count === 1
}

function advanced(items, previous) {
  const next = items?.[0]
  if (!next?.id) return false
  if (next.resetsAt !== previous.resetsAt) return true
  return next.id !== previous.id && !(next.dailyPosition < previous.dailyPosition)
}

function nextPost() {
  if (busy.value || delivery.value || !current.value) return
  if (scope.value !== 'all') {
    index.value = (index.value + 1) % entries.value.length
    settledPhoto.value = ''
    if (!reducedMotion.matches) delivery.value = 'next'
    return
  }
  if (resetDeadline && Date.now() >= resetDeadline) return load()
  if (lastRecommendation(current.value, entries.value.length)) {
    showToast(limitMessage)
    return
  }
  // 服务端确认进度后才换卡。网络重试会携带同一张卡和批次，不会多跳一条。
  const previous = current.value
  run(async signal => {
    // 翻页中离开或断网时，服务端可能已前进。返回首页时重新核对这一次进度。
    loaded = false
    const body = { currentId: previous.id, resetsAt: previous.resetsAt }
    let items = await api('discover/next', { body, signal })
    if (signal.aborted) return
    // 空回包不一定代表用完。先核实服务端位置，仅在同一批仍停在原卡时重试一次。
    if (!advanced(items, previous)) {
      items = await api('discover?scope=all', { signal })
      if (signal.aborted) return
      if (!items?.length) throw new Error('Missing Moments response')
      if (items?.length && !advanced(items, previous)) {
        if (items[0].id !== previous.id) throw new Error('Stale Moments response')
        if (lastRecommendation(items[0], items.length)) {
          setRecommendations(items)
          loaded = true
          return showToast(limitMessage)
        }
        items = await api('discover/next', { body, signal })
        if (signal.aborted) return
        if (!advanced(items, previous)) throw new Error('Moment did not advance')
      }
    }
    setRecommendations(items)
    loaded = true
    if (!current.value || current.value.id === previous.id) return
    settledPhoto.value = ''
    if (!reducedMotion.matches) delivery.value = 'next'
  })
}
</script>

<template>
  <main class="page discover"
    @pointerdown="startSwipe" @pointermove="moveSwipe" @pointerup="finishSwipe"
    @pointercancel="finishSwipe" @lostpointercapture="finishSwipe" @click.capture="guardClick">
    <header class="toolbar">
      <BrandMark variant="home" />
      <RouterLink class="icon glass" to="/post" :aria-label="$t('Post a moment')"
        ><img src="/assets/add.svg" alt=""
      /></RouterLink>
    </header>
    <nav ref="tabs" class="scopes" :aria-label="$t('Moments')">
      <button
        v-for="(label, key) in scopes"
        :key="key"
        :aria-pressed="key === scope"
        :disabled="busy && !!current"
        @click="changeScope(key)"
      >
        {{ $t(label) }}
      </button>
      <button class="icon" :aria-label="$t('About moments')" @click="about.showModal()">
        <img src="/assets/info.svg" alt="" />
      </button>
    </nav>
    <LoadState :busy="busy && !current" :problem="!current ? problem : ''" @retry="load">
      <section v-if="!current" class="empty moments-empty">
        <img src="/art/02-messengers/messenger-letter.webp" width="72" height="72" alt="" />
        <template v-if="scope === 'saved'">
          <h1>{{ $t('No saved moments') }}</h1>
          <button class="primary" @click="changeScope('all')">{{ $t('Explore moments') }}</button>
        </template>
        <template v-else-if="scope === 'mine'">
          <h1>{{ $t('Your first moment') }}</h1>
          <RouterLink class="primary" to="/post">{{ $t('Share a photo') }}</RouterLink>
        </template>
        <h1 v-else>{{ $t('Nothing here yet.') }}</h1>
      </section>
      <template v-else-if="current">
        <MomentDelivery
          :effect="delivery"
          :pending="!!current.mediaId && current.mediaId !== settledPhoto"
          @finish="finishDelivery"
        >
          <section class="moment" :key="current.id" :inert="!!delivery">
            <MediaImage
              v-if="current.mediaId"
              :id="current.mediaId"
              :alt="current.title || 'Moment'"
              @settled="settledPhoto = $event"
            />
            <div class="moment-content" @click.self="openMoment">
              <div class="row">
                <small v-if="scope === 'all'" dir="ltr">{{ current.dailyPosition ?? index + 1 }} / {{ current.dailyTotal ?? entries.length }}</small>
                <small v-else dir="ltr">{{ index + 1 }} / {{ entries.length }}</small>
                <button
                  class="icon bookmark"
                  :aria-pressed="isSaved"
                  :disabled="busy"
                  :aria-label="$t(isSaved ? 'Unsave moment' : 'Save moment')"
                  @click="toggleFavorite"
                >
                  <img src="/assets/bookmark.svg" alt="" />
                </button>
                <SafetyMenu
                  v-if="current.ownerId !== user.id"
                  :key="current.id"
                  :peer="current.ownerId"
                  :name="current.displayName"
                  kind="moment"
                  :target="current.id"
                  moment-menu
                />
              </div>
              <small class="topic" v-if="current.tags?.length" @click="openMoment">{{ $t(caption(current.tags[0])) }}</small>
              <small class="topic" v-else-if="current.ownerId === user.id" @click="openMoment">{{ $t('My moment') }}</small>
              <h1 dir="auto" @click="openMoment">{{ current.title || current.body }}</h1>
              <button class="author-name" @click="openMoment">
                <bdi>{{ current.displayName }}</bdi> {{ $t('· Public moment') }}
              </button>
            </div>
          </section>
        </MomentDelivery>
        <div
          class="moment-actions"
          :class="{ 'first-delivery': delivery === 'arrival', 'next-delivery': delivery === 'next' }"
        >
          <button
            v-if="current.ownerId !== user?.id"
            class="connect"
            :disabled="busy || !!delivery"
            @click="connect"
          >
            <img src="/art/02-messengers/messenger-pigeon.webp" alt="" />{{ $t(contactAction) }}
          </button>
          <button v-else class="connect" :disabled="busy || !!delivery" @click="openMoment">
            <img src="/art/02-messengers/messenger-pigeon.webp" alt="" />{{ $t('My moment') }}
          </button>
          <button class="next-post" :disabled="(scope !== 'all' && entries.length < 2) || busy || !!delivery" @click="nextPost">
            <img src="/art/02-messengers/messenger-letter.webp" alt="" />{{ $t('Next post') }}
          </button>
        </div>
        <p v-if="problem" role="status">{{ $t(problem) }}</p>
      </template>
    </LoadState>
    <OwnMomentDialog ref="detail" />
    <dialog ref="about">
      <h2>{{ $t('Moments') }}</h2>
      <p>
        {{
          $t(
            'Share a photo, save a moment or send a short introduction. Private letters are for people who have connected.'
          )
        }}
      </p>
      <button class="primary" @click="about.close()">{{ $t('Got it') }}</button>
    </dialog>
  </main>
</template>

<style scoped>
.moment-content {
  padding-inline: 20px 14px;
}
.moment-content > .row {
  gap: 12px;
}
.moment-content .bookmark {
  margin-inline-start: auto;
}
</style>
