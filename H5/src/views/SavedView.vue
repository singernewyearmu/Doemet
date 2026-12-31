<script setup>
import { inject, onActivated, ref, watch } from 'vue'
import { api, user } from '../services/api.js'
import { syncHiddenLetters } from '../services/drafts.js'
import { useTask } from '../services/task.js'
import LoadState from '../components/LoadState.vue'
import MailList from '../components/MailList.vue'
import MediaImage from '../components/MediaImage.vue'
import OwnMomentDialog from '../components/OwnMomentDialog.vue'
import PageHeader from '../components/PageHeader.vue'
import SafetyMenu from '../components/SafetyMenu.vue'

const updates = inject('pageUpdates')
const titles = ['Moments', 'Letters']
const category = ref('Moments')
const moments = ref(null)
const letters = ref(null)
const selected = ref(null)
const detail = ref(null)
const ownDetail = ref(null)
const { busy, problem, run, cancel } = useTask()
const { busy: removing, problem: removeProblem, run: remove } = useTask()

function load() {
  if (category.value === 'Moments' && moments.value) return
  if (category.value === 'Letters' && letters.value) return
  run(async (signal) => {
    if (category.value === 'Moments') {
      const items = await api('discover?scope=saved', { signal })
      if (!signal.aborted) moments.value = items
      return
    }
    await syncHiddenLetters(signal)
    if (signal.aborted) return
    const items = await api('letters?box=saved', { signal })
    if (!signal.aborted) letters.value = items
  })
}

function select(title) {
  if (category.value === title || removing.value) return
  cancel()
  problem.value = ''
  removeProblem.value = ''
  category.value = title
  load()
}

onActivated(load)

// 只在接口成功后更新列表。首页共用收藏编号，返回时不重新拉取动态。
watch(moments, items => {
  updates.savedMomentIds.value = items.map(item => item.id)
})

watch(updates.deletedMomentId, id => {
  if (!moments.value?.some(item => item.id === id)) return
  if (selected.value?.id === id) detail.value?.close()
  moments.value = moments.value.filter(item => item.id !== id)
})
watch(updates.changedMoment, item => {
  if (!moments.value || !item || item.ownerId !== user.value?.id) return
  if (!item.saved) {
    moments.value = moments.value.filter(post => post.id !== item.id)
    return
  }
  const existing = moments.value.find(post => post.id === item.id)
  if (existing) Object.assign(existing, item)
  else moments.value = [item, ...moments.value]
})

function unsave(item) {
  remove(async signal => {
    await api('discover/' + item.id + '/favorite', { method: 'DELETE', signal })
    if (!signal.aborted) moments.value = moments.value.filter(moment => moment.id !== item.id)
  })
}

function openMoment(item) {
  if (removing.value || detail.value.open) return
  if (item.ownerId === user.value.id) return ownDetail.value.open(item)
  selected.value = item
  detail.value.showModal()
}

function removeBlockedAuthor() {
  const ownerId = selected.value.ownerId
  detail.value.close()
  moments.value = moments.value.filter(moment => moment.ownerId !== ownerId)
  letters.value = null
}

function removeHiddenMoment() {
  const id = selected.value.id
  detail.value.close()
  moments.value = moments.value.filter(moment => moment.id !== id)
}

// 详情页取消收藏或隐藏信件后，直接更新保留的列表。
watch(updates.letter, item => {
  if (!item || !letters.value) return
  const index = letters.value.findIndex(letter => letter.id === item.id)
  if (index < 0) return
  if (item.removed || !item.saved) letters.value.splice(index, 1)
  else Object.assign(letters.value[index], item)
})
</script>

<template>
  <main class="page saved">
    <PageHeader title="Saved" back="/profile" />
    <div class="segments" role="tablist" :aria-label="$t('Saved')">
      <button
        v-for="title in titles"
        :key="title"
        role="tab"
        :aria-selected="category === title"
        :disabled="removing"
        @click="select(title)"
      >
        {{ $t(title) }}
      </button>
    </div>
    <section role="tabpanel" :aria-label="$t(category)" :aria-busy="busy">
      <LoadState :busy="busy" :problem="problem" @retry="load">
        <template v-if="category === 'Moments'">
          <p v-if="removeProblem" class="error" role="alert">{{ $t(removeProblem) }}</p>
          <div v-for="item in moments" :key="item.id" class="saved-item">
            <div class="saved-photo">
              <MediaImage size="thumb" v-if="item.mediaId" :id="item.mediaId" />
              <img v-else src="/assets/letter.png" alt="" />
            </div>
            <button class="saved-item-open" :disabled="removing" @click="openMoment(item)">
              <b dir="auto">{{ item.displayName }}</b>
              <small dir="auto">{{ item.title || item.body }}</small>
            </button>
            <button class="icon unsave" :disabled="removing" :aria-label="$t('Unsave moment')" @click="unsave(item)"></button>
          </div>
          <div v-if="!moments?.length" class="saved-empty">
            <img src="/assets/letter.png" width="112" height="112" alt="" />
            <h2>{{ $t('No saved moments') }}</h2>
          </div>
        </template>
        <MailList v-else-if="letters?.length" :entries="letters" box="saved" />
        <div v-else class="saved-empty">
          <img src="/art/04-illustrations/empty-mailbox.png" width="208" height="208" alt="" />
          <h2>{{ $t('No saved letters') }}</h2>
        </div>
      </LoadState>
    </section>
    <OwnMomentDialog ref="ownDetail" />
    <dialog class="moment-detail" ref="detail" @close="selected = null">
      <template v-if="selected">
        <div class="row">
          <RouterLink class="grow" dir="auto" :to="'/person/' + selected.ownerId" @click="detail.close()">
            {{ selected.displayName }}
          </RouterLink>
          <SafetyMenu
            v-if="selected.ownerId !== user.id"
            :peer="selected.ownerId"
            :name="selected.displayName"
            kind="moment"
            :target="selected.id"
            @blocked="removeBlockedAuthor"
            @hidden="removeHiddenMoment"
          />
          <button class="icon" :aria-label="$t('Close')" @click="detail.close()">×</button>
        </div>
        <MediaImage v-if="selected.mediaId" :id="selected.mediaId" />
        <p dir="auto">{{ selected.body || selected.title }}</p>
      </template>
    </dialog>
  </main>
</template>

<style scoped>
.saved {
  color: #faf7fc;
  -webkit-font-smoothing: antialiased;
  background:
    linear-gradient(0deg, var(--surface), transparent 25%),
    radial-gradient(ellipse 95% 40% at -12% 92%, #8546a12b, #6835890d 46%, transparent 78%);
  background-size: 100% calc(100% - 22px);
  background-repeat: no-repeat;
}
/* 系统字体已自带字距，按 s352 标题的实际占宽补偿。 */
.saved :deep(.page-header h1),
.saved-empty h2 {
  letter-spacing: -0.39px;
}
.saved :deep(.page-header h1) {
  font-size: 18px;
  line-height: 1.3;
  color: #faf7fc;
}
.saved .segments {
  margin-block: 16px 24px;
  gap: 12px;
}
.saved .segments button {
  min-height: 45px;
  background: #292339;
  color: #e5d8eb;
  font-size: 14px;
  font-weight: 510;
  line-height: 21px;
}
.saved .segments [aria-selected='true'] {
  background: linear-gradient(105deg, #ff70d1, #c46afa 55%, #ffbf59);
  color: white;
  font-weight: 700;
}
.saved-item {
  display: flex;
  align-items: center;
  position: relative;
  gap: 12px;
  padding-block: 16px;
  border-bottom: 1px solid #ffffff12;
}
.saved-photo {
  display: grid;
  flex: none;
  width: 56px;
  height: 64px;
  place-items: center;
}
.saved-photo :deep(img) {
  width: 56px;
  height: 64px;
  border-radius: 12px;
  object-fit: cover;
}
.saved-item-open {
  flex: 1;
  display: grid;
  min-width: 0;
  gap: 6px;
  font-size: 14px;
  text-align: start;
  overflow-wrap: anywhere;
}
/* 让缩略图和文字共用点击区域，单独保留图片重试和取消收藏的触摸入口。 */
.saved-item-open::before {
  content: '';
  position: absolute;
  inset: 0;
}
.saved-photo :deep(.retry-photo),
.unsave {
  position: relative;
  z-index: 1;
}
.saved-item-open small {
  font-size: 13px;
  line-height: 1.5;
  color: #cfbfd9;
}
.unsave::before {
  content: '';
  width: 22px;
  height: 22px;
  background: #f5a2e6;
  mask: url('/art/08-ui-icons/bookmark.svg') center / contain no-repeat;
}
.saved-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  min-height: min(460px, 57cqh);
  text-align: center;
}
.saved-empty h2 {
  font-size: 20px;
  line-height: 26px;
}
</style>
