<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../services/api.js'
import { useTask } from '../services/task.js'
import { upload } from '../services/content.js'
import PageHeader from '../components/PageHeader.vue'
const router = useRouter()
const photo = ref('')
const caption = ref('')
const composing = ref(false)
let file
let mediaId
let requestId = crypto.randomUUID()
function changeCaption() {
  requestId = crypto.randomUUID()
}
const { run, busy, problem, cancel } = useTask()
function pick(event) {
  const next = event.target.files[0]
  event.target.value = ''
  if (!next) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type)) {
    problem.value = 'Choose a JPEG, PNG or WebP image.'
    return
  }
  if (photo.value) URL.revokeObjectURL(photo.value)
  file = next
  mediaId = null
  requestId = crypto.randomUUID()
  photo.value = URL.createObjectURL(file)
  problem.value = ''
}
function submit() {
  if (busy.value || composing.value || !file || !caption.value.trim()) return
  // 上传期间固定本次发布的图片和文字，取消后晚到的响应不能覆盖下一张图片。
  const photoFile = file
  const post = { requestId, body: caption.value.trim() }
  run(async (signal) => {
    const image = mediaId || await upload(photoFile, signal, 'moment')
    if (signal.aborted || file !== photoFile) return
    mediaId = image
    const created = await api('discover', { body: { ...post, mediaId }, signal })
    if (signal.aborted) return
    await router.replace({ name: 'discover', query: { scope: 'mine', post: created.id } })
  })
}
onBeforeUnmount(() => {
  if (photo.value) URL.revokeObjectURL(photo.value)
})
</script>

<template>
  <main class="page">
    <PageHeader title="A little piece of today" back="/discover" />
    <form class="post" @submit.prevent="submit">
      <label class="photo-picker">
        <input type="file" data-purpose="moment" accept="image/png,image/jpeg,image/webp" :disabled="busy" @change="pick" />
        <img v-if="photo" class="picked" :src="photo" :alt="$t('Selected photo')" />
        <template v-else><img src="/assets/photo-add.svg" alt="" />{{ $t('Choose a photo') }}</template>
      </label>
      <label
        >{{ $t('A few words')
        }}<input
          v-model="caption"
          :disabled="busy"
          maxlength="1500"
          :placeholder="$t('A little moment worth keeping...')"
          @input="changeCaption"
          @compositionstart="composing = true"
          @compositionend="composing = false"
          @change="composing = false"
      /></label>
      <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
      <button class="primary" :disabled="busy || composing || !photo || !caption.trim()">
        {{ $t(busy ? 'Posting…' : 'Post') }}
      </button>
      <button v-if="busy" type="button" class="text-button" @click="cancel">{{ $t('Cancel') }}</button>
    </form>
  </main>
</template>
