<script setup>
import { ref, watch } from 'vue'
import { cachedPhoto, forgetPhoto, loadPhoto } from '../services/photos.js'
const props = defineProps({
  id: String,
  size: { type: String, default: '' },
  preview: String,
  alt: { type: String, default: '' }
})
const emit = defineEmits(['settled'])
const src = ref('')
const failed = ref(false)
const attempt = ref(0)
const fallback = ref(false)
watch(
  [() => props.id, () => props.size, attempt],
  async ([id, size], previous, onCleanup) => {
    if (id !== previous[0] || size !== previous[1]) fallback.value = false
    const controller = new AbortController()
    let url
    let placeholder
    onCleanup(() => {
      controller.abort()
      if (url) URL.revokeObjectURL(url)
      if (placeholder) URL.revokeObjectURL(placeholder)
    })
    failed.value = false
    src.value = ''
    if (!id) return
    const signal = controller.signal
    // 进入房间先显示轮播封面。弱网下原图还没下载完时，背景也保持可见。
    if (props.preview && !fallback.value && !cachedPhoto(id, size)) {
      try {
        const image = await loadPhoto(id, props.preview, signal)
        if (signal.aborted) return
        placeholder = URL.createObjectURL(image)
        src.value = placeholder
      } catch (error) {
        if (signal.aborted) return
        if (error.status && error.status < 500) return failedToLoad()
      }
    }
    try {
      const image = await loadPhoto(id, fallback.value ? '' : size, controller.signal)
      if (!signal.aborted) {
        url = URL.createObjectURL(image)
        if (placeholder) {
          const full = new Image()
          full.src = url
          await full.decode()
          if (signal.aborted) return
        }
        src.value = url
      }
    } catch (error) {
      if (signal.aborted) return
      if (placeholder && (!error.status || error.status >= 500)) return
      failedToLoad()
    }
  },
  { immediate: true }
)
function failedToLoad() {
  src.value = ''
  failed.value = true
  emit('settled', props.id)
}
function decodeFailed() {
  forgetPhoto(props.id, fallback.value ? '' : props.size)
  if (!fallback.value) {
    fallback.value = true
    attempt.value++
    return
  }
  failedToLoad()
}
</script>

<template>
  <img v-if="src" :key="src" :src="src" :alt="alt" decoding="async" @load="emit('settled', id)" @error="decodeFailed" />
  <button type="button" v-else-if="failed" class="retry-photo" @click="attempt++">
    {{ $t('Retry photo') }}
  </button>
  <span v-else class="spinner" role="status" :aria-label="$t('Loading photo')"></span>
</template>
