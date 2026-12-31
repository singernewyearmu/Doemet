<script setup>
import { computed, inject, onActivated, onDeactivated, onMounted, ref, watch } from 'vue'
import { api, user } from '../services/api.js'
import { useTask } from '../services/task.js'
import LoadState from './LoadState.vue'
import MediaImage from './MediaImage.vue'
import Postcard from './Postcard.vue'

const props = defineProps({ item: { type: Object, required: true } })
const author = ref()
const preview = ref()
const zoomed = ref(false)
const updates = inject('pageUpdates')
const { busy, problem, run } = useTask()
const mine = computed(() => props.item.userId === user.value?.id)
const profile = computed(() => '/person/' + props.item.userId)
const connected = computed(() => ['friends', 'connected'].includes(author.value?.relationship))
const label = computed(() => {
  if (connected.value) return 'Write'
  if (author.value?.request && !author.value.request.incoming) return 'Pending'
  return 'Connect'
})

// 浏览公开瓶不会建立联系。入口取决于作者的真实关系，写信时仍由服务器校验。
function loadAuthor() {
  if (mine.value) {
    author.value = user.value
    return
  }
  run(async signal => {
    const person = await api('users/' + props.item.userId, { signal })
    if (!signal.aborted) author.value = person
  })
}
onMounted(loadAuthor)
onActivated(() => {
  // 用户先点进资料导致请求被取消时，返回后只补齐未完成的加载。
  if (!author.value && !busy.value && !problem.value) loadAuthor()
})
onDeactivated(() => preview.value?.close())
watch(updates.contact, change => {
  if (change?.person.id === props.item.userId) author.value = change.person
})
function openPhoto() {
  if (preview.value.open) return
  zoomed.value = true
  preview.value.showModal()
}
</script>

<template>
  <section class="public-bottle">
    <RouterLink class="bottle-author" :to="profile">
      <span class="face-icon">
        <MediaImage v-if="author?.avatarId" :id="author.avatarId" size="thumb" />
        <span v-else>{{ item.displayName?.[0] }}</span>
      </span>
      <span>
        <bdi>{{ author?.displayName || item.displayName }}</bdi>
        <small>{{ $t(item.topic) }} · {{ $t('Public bottle') }}</small>
      </span>
      <img src="/assets/next.svg" alt="" />
    </RouterLink>
    <div v-if="item.mediaId" class="bottle-picture">
      <MediaImage :id="item.mediaId" size="card" preview="thumb" />
      <button class="bottle-photo" :aria-label="$t('View photo')" @click="openPhoto"></button>
    </div>
    <Postcard
      v-if="item.body && item.paper && item.paper !== 'classic'"
      :item="{ paper: item.paper, body: item.body }"
    />
    <p v-else-if="item.body" dir="auto" class="bottle-words">{{ item.body }}</p>
    <LoadState :busy="busy" :problem="problem" @retry="loadAuthor" />
    <RouterLink
      v-if="author?.displayName && !mine && !author.profileOnly && author.relationship !== 'blocked'"
      class="primary bottle-action"
      :to="connected ? { path: '/write', query: { to: item.userId } } : profile"
    >
      <img class="line-icon" src="/art/08-ui-icons/user-plus.svg" alt="" />
      {{ $t(label) }}
    </RouterLink>
    <dialog ref="preview" class="sheet photo-preview" @close="zoomed = false">
      <header class="page-header">
        <button class="icon" :aria-label="$t('Back')" @click="preview.close()">
          <img src="/assets/back.svg" alt="" />
        </button>
        <h1>{{ $t('Photo') }}</h1>
      </header>
      <MediaImage v-if="zoomed" :id="item.mediaId" preview="card" />
    </dialog>
  </section>
</template>

<style scoped>
.bottle-author {
  display: grid;
  align-items: center;
  grid-template-columns: 44px minmax(0, 1fr) 20px;
  gap: 12px;
  min-height: 52px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
  color: #faf7fc;
}
.bottle-author small {
  display: block;
  margin-top: 4px;
  color: #cfc4d8;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.5;
}
:root[dir='rtl'] .bottle-author > img {
  transform: scaleX(-1);
}
.bottle-picture {
  display: grid;
  grid-template: 100% / 100%;
  place-items: center;
  height: min(280px, 86vw);
  margin-top: 16px;
  border-radius: 22px;
  overflow: hidden;
  background: #292137;
}
.bottle-picture > * {
  grid-area: 1 / 1;
}
.bottle-picture :deep(img),
.bottle-photo {
  grid-area: 1 / 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.bottle-picture :deep(.retry-photo) {
  grid-area: 1 / 1;
  z-index: 1;
}
.public-bottle .card-view {
  margin-top: 20px;
}
.bottle-words {
  margin-top: 20px;
  font-size: 15px;
  line-height: 1.65;
  white-space: pre-wrap;
  color: #f5eef8;
}
.bottle-action {
  margin-top: 24px;
  gap: 6px;
  min-height: 46px;
  border-radius: 14px;
  background: linear-gradient(105deg, #ff70d1, #c46afa 55%, #ffbf59);
  font-size: 12px;
}
.photo-preview > :deep(img) {
  width: 100%;
  height: auto;
  max-height: none;
  object-fit: contain;
}
</style>
