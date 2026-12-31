<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { consent } from '../services/consent.js'
import { api, restore, user, errorText } from '../services/api.js'
const router = useRouter()
const bottle = ref()
const pending = ref(false)
const problem = ref('')
const controller = new AbortController()
async function enter() {
  if (pending.value) return
  pending.value = true
  problem.value = ''
  try {
    const signal = controller.signal
    await api('bootstrap', { public: true, signal })
    if (consent.value) {
      await restore(signal)
      // 回访时接口和动效并行。只等瓶子的首次回弹，不等待循环动画或手动点击。
      const intro = bottle.value?.getAnimations().find(animation => animation.animationName === 'splash-launch')
      if (intro) await intro.finished.catch(() => {})
    }
    if (signal.aborted) return
    if (user.value) await router.replace('/discover')
    else if (consent.value) await router.replace('/login')
    else await router.push('/welcome')
  } catch (error) {
    problem.value = errorText(error)
  } finally {
    pending.value = false
  }
}
onMounted(() => {
  if (consent.value) enter()
})
onBeforeUnmount(() => controller.abort())
</script>

<template>
  <main class="splash page">
    <div class="sky" aria-hidden="true">
      <div class="constellation">
        <i class="twinkle left">✦</i><i class="twinkle right">✧</i> <i class="twinkle top">✦</i
        ><i class="twinkle bottom">✧</i>
        <span class="orbit"></span>
        <img ref="bottle" class="carrier bottle" src="/art/02-messengers/messenger-bottle.webp" alt="" />
        <img class="carrier pigeon" src="/art/02-messengers/messenger-pigeon.webp" alt="" />
        <img class="carrier bat" src="/art/02-messengers/messenger-bat.webp" alt="" />
        <img class="carrier letter" src="/art/02-messengers/messenger-letter.webp" alt="" />
        <img class="carrier whisper" src="/art/02-messengers/messenger-whisper.webp" alt="" />
        <span class="sticker hello">{{ $t('hello!') }}</span>
        <span class="sticker slow">{{ $t('take it slow') }}</span>
      </div>
    </div>
    <footer class="splash-footer">
      <h1 dir="ltr">doemet<span>.</span></h1>
      <p>{{ $t('Little moments, closer together.') }}</p>
      <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
      <button
        class="splash-next"
        :disabled="pending"
        :aria-label="$t(problem ? 'Try again' : 'Continue')"
        @click="enter"
      >
        <span v-if="pending" class="spinner"></span>
        <span v-else-if="problem">↻</span>
        <img v-else class="next-arrow" src="/art/08-ui-icons/arrow-right.svg" alt="" />
      </button>
    </footer>
  </main>
</template>
