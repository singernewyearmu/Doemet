<script setup>
import { ref, computed, inject, onActivated, onDeactivated, onBeforeUnmount, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { api } from '../services/api.js'
import { useCategorySwipe } from '../services/categorySwipe.js'
import { isPendingBottle } from '../services/content.js'
import { useTask } from '../services/task.js'
import { syncHiddenLetters } from '../services/drafts.js'
import LoadState from '../components/LoadState.vue'
import MailList from '../components/MailList.vue'
import BottleShelf from '../components/BottleShelf.vue'
const router = useRouter(),
  route = useRoute()
const boxes = {
  inbox: 'Inbox',
  travelling: 'Travelling',
  bottles: 'Bottles',
  mine: 'My bottles'
}
const emptyTitles = {
  inbox: 'No letters yet',
  travelling: 'No letters on the way',
  mine: 'No bottles sent yet'
}
const boxKeys = ['inbox', 'travelling', 'bottles']
const tabs = ref()
const box = ref('inbox')
const entries = ref([])
const { busy, problem, run, cancel } = useTask()
const bottle = computed(() => ['bottles', 'mine'].includes(box.value))
const hasPendingBottle = computed(() => entries.value.some(isPendingBottle))
const returning = inject('returning')
const updates = inject('pageUpdates')
let loaded = false
watch(updates.letter, item => {
  if (!item) return
  const index = entries.value.findIndex(entry => entry.id === item.id)
  if (index < 0) {
    if (bottle.value && isPendingBottle(item)) {
      entries.value = [item, ...entries.value.filter(entry => !isPendingBottle(entry))]
    }
    return
  }
  if (item.removed || (box.value === 'travelling' && item.status !== 'travelling') ||
      (box.value === 'bottles' && item.status !== 'published' && !isPendingBottle(item))) {
    entries.value.splice(index, 1)
    return
  }
  Object.assign(entries.value[index], item)
})
let timer
function load() {
  if (route.name !== 'inbox') return
  const next = Object.hasOwn(boxes, route.query.box) ? route.query.box : 'inbox'
  if (next !== box.value) {
    cancel()
    loaded = false
    entries.value = []
    box.value = next
    if (tabs.value) tabs.value.parentElement.scrollTop = 0
  }
  run(async (signal) => {
    let list
    if (next === 'bottles') {
      // 公开列表不包含审核中的瓶子，仅在本人的信箱中置顶自己的待审记录。
      const [published, own] = await Promise.all([
        api('bottles', { signal }),
        api('bottles?scope=mine', { signal })
      ])
      if (signal.aborted) return
      const pending = own.find(isPendingBottle)
      list = published.filter(item => item.status === 'published')
      if (pending && !list.some(item => item.id === pending.id)) list.unshift(pending)
    } else if (next === 'mine') {
      list = await api('bottles?scope=mine', { signal })
    } else {
      await syncHiddenLetters(signal)
      if (signal.aborted) return
      const path = next === 'travelling' ? 'letters?box=travelling&journey=1' : 'letters?box=inbox'
      list = await api(path, { signal })
    }
    if (signal.aborted) return
    entries.value = list
    loaded = true
  })
}
onActivated(() => {
  if (!returning.value || !loaded || box.value !== (route.query.box || 'inbox')) load()
  timer = setInterval(load, 15000)
})
onDeactivated(() => clearInterval(timer))
onBeforeUnmount(() => clearInterval(timer))
watch(() => route.name === 'inbox' ? route.fullPath : '', (to, from) => {
  if (to && from) load()
})
function change(key) {
  if (box.value === key) return
  router.replace({ name: 'inbox', query: { box: key } })
}

const { startSwipe, moveSwipe, finishSwipe, guardClick } = useCategorySwipe({
  tabs,
  keys: boxKeys,
  selected: box,
  select: change,
  panels: ':scope > .mail-panels'
})
</script>
<template>
  <main class="page inbox"
    @pointerdown="startSwipe" @pointermove="moveSwipe" @pointerup="finishSwipe"
    @pointercancel="finishSwipe" @lostpointercapture="finishSwipe" @click.capture="guardClick">
    <header class="toolbar">
      <h1>{{ $t('Letters') }}</h1>
      <RouterLink class="icon" to="/account/friends" :aria-label="$t('Connections')"
        ><img src="/assets/connections.svg" alt=""
      /></RouterLink>
      <RouterLink class="icon" to="/write" :aria-label="$t('Write a letter')"
        ><img src="/assets/compose.svg" alt=""
      /></RouterLink>
    </header>
    <div class="segments" ref="tabs">
      <button
        v-for="key in boxKeys"
        :key="key"
        :aria-pressed="box === key"
        @click="change(key)"
      >
        <span>{{ $t(boxes[key]) }}</span>
      </button>
    </div>
    <div class="mail-panels">
      <BottleShelf v-if="box === 'bottles'" :entries="entries" :busy="busy" :problem="problem" @retry="load" />
      <template v-else>
        <template v-if="box === 'mine'">
          <h3>{{ $t(boxes.mine) }}</h3>
          <RouterLink v-if="!hasPendingBottle" class="text-button" to="/write?carrier=bottle">
            {{ $t('Send a bottle') }}
          </RouterLink>
        </template>
        <LoadState :busy="busy && !entries.length" :problem="problem" @retry="load" />
        <section v-if="!entries.length && !busy && !problem" class="empty mailbox">
          <img src="/art/04-illustrations/empty-mailbox.png" alt="" />
          <h2>{{ $t(emptyTitles[box]) }}</h2>
          <RouterLink v-if="!bottle" class="primary" to="/write">{{ $t('Write a letter') }}</RouterLink>
        </section>
        <MailList :entries="entries" :box="box" />
      </template>
    </div>
  </main>
</template>
