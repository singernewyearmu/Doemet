<script setup>
import { nextTick, onBeforeUnmount, onDeactivated, ref, shallowRef, watch } from 'vue'
import { upload } from '../services/content.js'
import { createLiveRoom, openLiveCamera } from '../services/stream.js'
import { errorText } from '../services/api.js'
import { useTask } from '../services/task.js'

const props = defineProps({ initialProblem: String })
const emit = defineEmits(['broadcast'])
const title = defineModel({ type: String, required: true })
const { run, busy, cancel, problem } = useTask()
problem.value = props.initialProblem || ''
const titleInput = ref()
const coverInput = ref()
const preview = ref('')
const cameraFrame = ref(false)
const camera = shallowRef(null)
const player = ref()
const ready = ref(false)
const mirrored = ref(false)
const retaking = ref(false)
let file
let coverId
let coverUploadId
let requestId = crypto.randomUUID()
let previewTimeout

function cancelStart() {
  cancel()
  clearTimeout(previewTimeout)
  ready.value = false
  retaking.value = false
  if (player.value) player.value.srcObject = null
  if (!camera.value) return
  for (const track of camera.value.getTracks()) {
    track.onended = null
    track.stop()
  }
  camera.value = null
}

function cameraUnavailable() {
  cancelStart()
  problem.value = errorText({ code: 'MEDIA_DENIED' })
}

function changeCover(next, fromCamera) {
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = URL.createObjectURL(next)
  file = next
  cameraFrame.value = fromCamera
  coverId = null
  coverUploadId = crypto.randomUUID()
  requestId = crypto.randomUUID()
  problem.value = ''
}

function pick(event) {
  const next = event.target.files[0]
  event.target.value = ''
  if (!next || busy.value) return
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type)) {
    problem.value = 'Choose a JPEG, PNG or WebP image.'
    return
  }
  changeCover(next, false)
}

// 仅截取预览框内可见的画面，避免把画面两侧未展示的内容带入公开封面。
async function takeCover(signal) {
  const video = player.value
  if (!video?.videoWidth || !video.videoHeight || video.readyState < 2) throw { code: 'MEDIA_DENIED' }
  const bounds = video.getBoundingClientRect()
  if (!bounds.width || !bounds.height) throw { code: 'MEDIA_DENIED' }
  const ratio = bounds.width / bounds.height
  const width = Math.min(video.videoWidth, video.videoHeight * ratio)
  const height = Math.min(video.videoHeight, video.videoWidth / ratio)
  const left = (video.videoWidth - width) / 2
  const top = (video.videoHeight - height) / 2
  const scale = Math.min(1, 1280 / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  try {
    const context = canvas.getContext('2d')
    if (!context) throw { code: 'MEDIA_DENIED' }
    if (mirrored.value) {
      context.translate(canvas.width, 0)
      context.scale(-1, 1)
    }
    context.drawImage(video, left, top, width, height, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.86))
    if (signal.aborted) return
    if (!blob?.size) throw { code: 'MEDIA_DENIED' }
    changeCover(new File([blob], 'cover.jpg', { type: blob.type }), true)
  } finally {
    canvas.width = canvas.height = 0
  }
}

function retakeCover() {
  titleInput.value.blur()
  run(async signal => {
    retaking.value = true
    try {
      await takeCover(signal)
    } finally {
      if (!signal.aborted) retaking.value = false
    }
  })
}

// 先确认两条采集轨道和首帧都可用。此时不建房、不连接观众。
async function checkCamera(signal) {
  const source = await openLiveCamera(signal)
  if (!source) return
  camera.value = source
  const video = source.getVideoTracks()[0]
  const audio = source.getAudioTracks()[0]
  if (video?.readyState !== 'live' || audio?.readyState !== 'live') return cameraUnavailable()
  for (const track of source.getTracks()) track.onended = cameraUnavailable
  mirrored.value = video.getSettings().facingMode !== 'environment'
  await nextTick()
  if (signal.aborted) return
  previewTimeout = setTimeout(cameraUnavailable, 10000)
  try {
    player.value.muted = true
    player.value.srcObject = source
    await player.value.play()
    if (signal.aborted) return
    if (!file) await takeCover(signal)
    if (signal.aborted) return
    clearTimeout(previewTimeout)
    ready.value = true
  } catch {
    if (!signal.aborted) cameraUnavailable()
  }
}

async function startLive(signal) {
  const source = camera.value
  if (!source?.active || source.getTracks().some(track => track.readyState !== 'live')) {
    return cameraUnavailable()
  }
  if (!coverId) {
    const uploaded = await upload(file, signal, 'cover', coverUploadId)
    if (signal.aborted) return
    coverId = uploaded
  }
  const body = { mode: 'video', title: title.value.trim(), coverId, requestId }
  let result
  try {
    result = await createLiveRoom(body, signal)
  } catch (error) {
    if (!signal.aborted && error.status === 410) requestId = crypto.randomUUID()
    throw error
  }
  if (signal.aborted) return
  if (result.videoLive === false) {
    requestId = crypto.randomUUID()
    throw { code: 'STREAM_UNAVAILABLE' }
  }
  // 开播成功后由直播间接管同一条流，卸载表单不能关闭相机。
  camera.value = null
  emit('broadcast', result.id, source)
}

function advance(event) {
  if (busy.value || event.detail > 1) return
  if (!title.value.trim()) {
    problem.value = 'Add a live title.'
    titleInput.value.focus()
    return
  }
  titleInput.value.blur()
  if (ready.value) run(startLive)
  else run(checkCamera)
}

// 键盘完成键只结束编辑，开播必须主动点击主按钮。
function finishTitle(event) {
  if (event.isComposing) return
  event.preventDefault()
  titleInput.value.blur()
}

watch(title, () => {
  requestId = crypto.randomUUID()
  if (problem.value === 'Add a live title.') problem.value = ''
})
function pauseCamera() {
  if (document.hidden && camera.value) cancelStart()
}
document.addEventListener('visibilitychange', pauseCamera)
window.addEventListener('pagehide', cancelStart)
onDeactivated(cancelStart)
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', pauseCamera)
  window.removeEventListener('pagehide', cancelStart)
  cancelStart()
  if (preview.value) URL.revokeObjectURL(preview.value)
})
</script>

<template>
  <form class="room-form" @submit.prevent>
    <button v-if="!camera" type="button" class="cover-picker" :disabled="busy" @click="coverInput.click()">
      <template v-if="preview">
        <img class="cover-preview" :src="preview" alt="" />
        <span class="cover-action">{{ $t('Change cover') }}</span>
      </template>
      <template v-else>
        <span class="cover-art"><img src="/assets/live/image-plus.svg" alt="" /></span>
        <strong>{{ $t('Add cover') }}</strong>
        <span class="cover-hint">{{ $t('Or use a camera frame') }}</span>
      </template>
    </button>
    <div v-else class="camera-check">
      <video ref="player" class="camera-preview" :class="{ mirrored }" playsinline muted></video>
      <span class="private-badge">
        <img src="/assets/live/lock.svg" alt="" />{{ $t('Only you') }}
      </span>
      <div v-if="ready" class="camera-tools">
        <button type="button" class="change-cover" :aria-label="$t('Change cover')" :disabled="busy" @click="coverInput.click()">
          <img class="cover-thumbnail" :src="preview" alt="" />
          <span>{{ $t(cameraFrame ? 'Camera frame' : 'Change cover') }}</span>
          <img src="/assets/live/edit.svg" alt="" />
        </button>
        <button type="button" class="retake-cover icon" :aria-label="$t('Retake cover')" :disabled="busy" @click="retakeCover">
          <img src="/assets/live/camera.svg" alt="" />
        </button>
      </div>
    </div>
    <input ref="coverInput" type="file" data-purpose="cover" accept="image/jpeg,image/png,image/webp" hidden @change="pick" />
    <div>
      <label for="live-title">{{ $t('Live title') }}</label>
      <input
        id="live-title"
        ref="titleInput"
        v-model="title"
        type="text"
        :dir="title ? 'auto' : undefined"
        enterkeyhint="done"
        maxlength="120"
        :readonly="busy"
        :placeholder="$t('Share a little of your world…')"
        @keydown.enter="finishTitle"
      />
      <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
    </div>
    <button class="primary" type="button" :disabled="busy" :aria-busy="busy" @click="advance">
      <span v-if="busy && !retaking" class="spinner" aria-hidden="true"></span>
      <template v-if="busy && !retaking">{{ $t(ready ? 'Connecting…' : 'Checking…') }}</template>
      <template v-else>{{ $t(ready ? 'Start live' : 'Check camera & mic') }}</template>
    </button>
    <button v-if="busy && !retaking && (!camera || ready)" type="button" class="text-button" @click="cancelStart">
      {{ $t('Cancel') }}
    </button>
  </form>
</template>
