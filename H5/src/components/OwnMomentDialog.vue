<script setup>
import { inject, nextTick, onActivated, onBeforeUnmount, onDeactivated, ref } from 'vue'
import { useRoute } from 'vue-router'
import { api, user } from '../services/api.js'
import { caption, upload } from '../services/content.js'
import { useTask } from '../services/task.js'
import MediaImage from './MediaImage.vue'

const route = useRoute()
const updates = inject('pageUpdates')
const showToast = inject('showToast')
const detail = ref(null)
const confirmation = ref(null)
const selected = ref(null)
const picker = ref(null)
const editing = ref(false)
const text = ref('')
const preview = ref('')
const composing = ref(false)
const { run, busy, problem, cancel } = useTask()
const deletion = useTask()
let photo
let uploadedId
let visitingProfile = false

async function open(item) {
  if (!item?.id || item.ownerId !== user.value?.id || selected.value) return
  const saved = updates.savedMomentIds.value?.includes(item.id) ?? Boolean(item.saved)
  selected.value = { ...item, saved }
  problem.value = ''
  await nextTick()
  if (selected.value) detail.value.showModal()
}
defineExpose({ open })

function updateMoment(item) {
  selected.value = item
  const saved = updates.savedMomentIds
  if (saved.value && saved.value.includes(item.id) !== item.saved) {
    if (item.saved) saved.value = [...saved.value, item.id]
    else saved.value = saved.value.filter(id => id !== item.id)
  }
  updates.changedMoment.value = { ...item }
}

function toggleFavorite() {
  const item = selected.value
  run(async signal => {
    const method = item.saved ? 'DELETE' : 'PUT'
    const result = await api('discover/' + item.id + '/favorite', { method, signal })
    if (signal.aborted || item.ownerId !== user.value?.id) return
    updateMoment({ ...item, saved: result.active ?? !item.saved })
  })
}

function edit() {
  problem.value = ''
  text.value = selected.value.body || selected.value.title || ''
  editing.value = true
}

function pick(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file || busy.value) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    problem.value = 'Choose a JPEG, PNG or WebP image.'
    return
  }
  if (preview.value) URL.revokeObjectURL(preview.value)
  photo = file
  preview.value = URL.createObjectURL(file)
  uploadedId = null
  problem.value = ''
}

function finishEdit() {
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = ''
  photo = null
  uploadedId = null
  text.value = ''
  composing.value = false
  editing.value = false
  problem.value = ''
}

function save() {
  const item = selected.value
  const body = text.value.trim()
  if (busy.value || composing.value || !body) return
  run(async signal => {
    // 编辑请求失败时保留已经上传的图片，重试不重复上传。
    if (photo && !uploadedId) {
      const id = await upload(photo, signal, 'moment')
      if (signal.aborted) return
      uploadedId = id
    }
    const mediaId = uploadedId || item.mediaId || null
    const result = await api('discover/' + item.id, { method: 'PUT', body: { body, mediaId }, signal })
    if (signal.aborted || item.ownerId !== user.value?.id) return
    if (result.id !== item.id || result.ownerId !== item.ownerId) throw new Error('Invalid moment')
    updateMoment({ ...result, saved: Boolean(result.saved ?? item.saved) })
    finishEdit()
  })
}

function back(event) {
  event.preventDefault()
  if (busy.value) return
  if (!editing.value) return detail.value.close()
  finishEdit()
}

function confirmDelete() {
  problem.value = ''
  deletion.problem.value = ''
  confirmation.value.showModal()
}

function discard() {
  const item = selected.value
  if (!item || item.ownerId !== user.value?.id || !confirmation.value.open) return
  deletion.run(async signal => {
    await api('discover/' + item.id, { method: 'DELETE', signal })
    if (signal.aborted || user.value?.id !== item.ownerId) return
    confirmation.value.close()
    detail.value.close()
    const saved = updates.savedMomentIds
    if (saved.value) saved.value = saved.value.filter(id => id !== item.id)
    updates.deletedMomentId.value = item.id
    showToast('Moment deleted.')
  })
}

function release() {
  if (visitingProfile || detail.value?.open) return
  cancel()
  finishEdit()
  selected.value = null
}

// 从作者头像查看自己的公开资料，返回时恢复同一条动态，不重新请求上级列表。
onDeactivated(() => {
  visitingProfile = detail.value?.open && route.name === 'person' && route.params.id === selected.value?.ownerId
  confirmation.value?.close()
  detail.value?.close()
  release()
})
onActivated(() => {
  if (!visitingProfile) return
  visitingProfile = false
  if (selected.value?.ownerId !== user.value?.id) return release()
  detail.value.showModal()
})
onBeforeUnmount(finishEdit)
</script>

<template>
  <dialog ref="detail" class="sheet own-moment" :aria-label="$t(editing ? 'Edit your moment' : 'A little moment')"
    :aria-busy="busy" @cancel="back" @close="release">
    <template v-if="selected">
      <header class="page-header">
        <button class="icon" :aria-label="$t('Back')" :disabled="busy" @click="back">
          <img src="/assets/back.svg" alt="" />
        </button>
        <h1>{{ $t(editing ? 'Edit your moment' : 'A little moment') }}</h1>
      </header>
      <form v-if="editing" class="moment-editor" @submit.prevent="save">
        <div class="post-photo-area">
          <img v-if="preview" class="photo-full" :src="preview" :alt="$t('Selected photo')" />
          <MediaImage v-else-if="selected.mediaId" class="photo-full" :id="selected.mediaId" :alt="$t('Selected photo')" />
          <input ref="picker" type="file" data-purpose="moment" accept="image/png,image/jpeg,image/webp" hidden
            :disabled="busy" @change="pick" />
          <button type="button" class="post-change" :disabled="busy" @click="picker.click()">
            {{ $t(preview || selected.mediaId ? 'Change photo' : 'Choose a photo') }}
          </button>
        </div>
        <label>
          {{ $t('A few words') }}
          <textarea v-model="text" dir="auto" rows="2" maxlength="1500" :disabled="busy"
            :placeholder="$t('A little moment worth keeping...')"
            @compositionstart="composing = true" @compositionend="composing = false" />
        </label>
        <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
        <button class="primary" :disabled="busy || composing || !text.trim()" :aria-label="$t('Save changes')">
          <span v-if="busy" class="spinner"></span>
          <template v-else>{{ $t('Save changes') }}</template>
        </button>
        <button v-if="busy" type="button" class="text-button" @click="cancel">{{ $t('Cancel') }}</button>
      </form>
      <div v-else class="moment-preview">
        <RouterLink class="detail-author" :to="'/person/' + selected.ownerId" :inert="busy">
          <span class="face-icon">
            <MediaImage v-if="user?.avatarId" size="thumb" :id="user.avatarId" />
            <span v-else>{{ user?.displayName?.slice(0, 1) }}</span>
          </span>
          <span>
            <bdi>{{ user?.displayName }}</bdi>
            <small v-if="selected.tags?.length">{{ selected.tags.map(tag => $t(caption(tag))).join(' · ') }}</small>
            <small v-else>{{ $t('My moment') }}</small>
          </span>
        </RouterLink>
        <MediaImage v-if="selected.mediaId" class="photo-full" :id="selected.mediaId" :alt="selected.body || selected.title" />
        <p class="detail-caption" dir="auto">{{ selected.body || selected.title }}</p>
        <div class="photo-actions">
          <button :aria-pressed="selected.saved" :aria-label="$t(selected.saved ? 'Unsave moment' : 'Save moment')"
            :disabled="busy" @click="toggleFavorite">
            <img class="line-icon" src="/art/08-ui-icons/bookmark.svg" alt="" />
          </button>
          <button :aria-label="$t('Edit post')" :disabled="busy" @click="edit">
            <img class="line-icon" src="/art/08-ui-icons/pen-line.svg" alt="" />
          </button>
          <button class="danger" :aria-label="$t('Delete post')" :disabled="busy" @click="confirmDelete">
            <img class="line-icon" src="/art/08-ui-icons/trash-2.svg" alt="" />
          </button>
        </div>
        <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
      </div>
    </template>
  </dialog>
  <dialog ref="confirmation" class="delete-moment" :aria-label="$t('Delete moment?')"
    :aria-busy="deletion.busy.value" @cancel="deletion.busy.value && $event.preventDefault()">
    <h2>{{ $t('Delete moment?') }}</h2>
    <p v-if="deletion.problem.value" class="error" role="alert">{{ $t(deletion.problem.value) }}</p>
    <button class="primary" :disabled="deletion.busy.value" @click="discard">{{ $t('Delete') }}</button>
    <button class="text-button" :disabled="deletion.busy.value" @click="confirmation.close()">{{ $t('Cancel') }}</button>
  </dialog>
</template>

<style scoped>
.own-moment[open] {
  display: flex;
  flex-direction: column;
  text-align: start;
}
.own-moment .page-header {
  flex: none;
}
.own-moment .page-header h1 {
  margin: 0;
  font-size: 17px;
  line-height: 1.3;
  letter-spacing: -0.3px;
}
.moment-preview,
.moment-editor {
  overflow-y: auto;
  overscroll-behavior: contain;
  margin-top: 16px;
  scrollbar-width: none;
}
.detail-author {
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 44px;
  margin-bottom: 12px;
  font-weight: 600;
  text-decoration: none;
  color: inherit;
}
.detail-author .face-icon {
  width: 36px;
  height: 36px;
}
.detail-author small {
  display: block;
  margin-top: 4px;
  color: #cfc4d8;
  font-weight: 400;
}
img.photo-full {
  display: block;
  width: 100%;
  max-height: 540px;
  object-fit: cover;
  border-radius: 22px;
}
.moment-preview .detail-caption {
  white-space: pre-wrap;
  font-size: 13px;
  margin: 12px 0 0;
  color: #c8c1d4;
}
.photo-actions {
  display: flex;
  gap: 9px;
  margin: 12px 0 8px;
}
.photo-actions button {
  display: grid;
  place-items: center;
  background: #2d293c;
  border-radius: 14px;
  width: 44px;
  min-height: 46px;
}
.photo-actions button:first-child {
  background: #30283d;
}
.photo-actions button[aria-pressed='true'] img {
  filter: brightness(0) saturate(100%) invert(80%) sepia(26%) saturate(1022%) hue-rotate(279deg);
}
.post-photo-area {
  position: relative;
  min-height: 80px;
}
.post-photo-area img.photo-full {
  height: 270px;
}
.post-change {
  position: absolute;
  inset-inline-end: 14px;
  bottom: 14px;
  display: flex;
  align-items: center;
  min-height: 44px;
  margin: 0;
  padding: 0 16px;
  border-radius: 14px;
  background: #21102cdd;
  color: #fff;
  font-size: 13px;
  font-weight: 650;
}
/* 键盘弹出后先收紧预览，让输入框和保存按钮同时留在可视区。 */
.keyboard .moment-editor {
  margin-top: 4px;
}
.keyboard .post-photo-area {
  min-height: 44px;
}
.keyboard .post-photo-area img.photo-full {
  height: clamp(44px, calc(var(--visible-height) - 326px), 200px);
}
.keyboard .post-change {
  inset-inline-end: 0;
  bottom: 0;
}
.keyboard .moment-editor label {
  margin-top: 8px;
}
.keyboard .moment-editor .primary {
  margin-top: 10px;
}
</style>
