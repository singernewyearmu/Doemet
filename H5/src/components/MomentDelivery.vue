<script setup>
import { ref, watch } from 'vue'

const props = defineProps({ effect: String, pending: Boolean })
const sealClosed = ref(false)
const emit = defineEmits(['finish'])
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function finish() {
  emit('finish')
}
function onAnimationEnd(event) {
  if (event.animationName === 'moment-unfold') finish()
}

watch(
  () => props.effect,
  (effect, _, onCleanup) => {
    sealClosed.value = false
    if (!effect) return
    // 封口即将掀起时，慢图最多再等 600 毫秒。失败或超时仍能看正文并重试图片。
    const sealTime = effect === 'arrival' ? 1310 : 140
    const hold = setTimeout(() => {
      sealClosed.value = true
    }, sealTime)
    const resume = setTimeout(() => {
      sealClosed.value = false
    }, sealTime + 600)
    // 卡片落定正常由动画事件解锁，系统中断动画时由计时器兜底。
    const fallback = setTimeout(finish, sealTime + 1800)
    reducedMotion.addEventListener('change', finish)
    onCleanup(() => {
      clearTimeout(hold)
      clearTimeout(resume)
      clearTimeout(fallback)
      reducedMotion.removeEventListener('change', finish)
    })
  },
  { immediate: true }
)
</script>

<template>
  <div
    class="moment-stage"
    :class="[effect, { 'wait-photo': sealClosed && pending }]"
    :aria-busy="!!effect"
    @animationend="onAnimationEnd"
  >
    <template v-if="effect">
      <div class="delivery-sky" aria-hidden="true"></div>
      <div v-if="effect === 'arrival'" class="couriers" aria-hidden="true">
        <svg
          class="flight-lines"
          viewBox="0 0 320 400"
          preserveAspectRatio="none"
          fill="none"
          stroke-linecap="round"
          stroke-width="1.6"
          stroke-dasharray="2 8"
        >
          <path d="M-6 156 Q25 58 104 74 T160 200" stroke="#94ddec" />
          <path d="M265 -8 C324 118 187 48 160 200" stroke="#e1aeff" />
          <path d="M-8 365 C90 359 32 212 160 200" stroke="#8bffe1" />
          <path d="M338 343 Q217 361 160 200" stroke="#ffdb9d" />
        </svg>
        <img class="courier flight-pigeon" src="/art/02-messengers/messenger-pigeon.webp" alt="" />
        <img class="courier flight-bat" src="/art/02-messengers/messenger-bat.webp" alt="" />
        <img class="courier flight-whisper" src="/art/02-messengers/messenger-whisper.webp" alt="" />
        <img class="courier flight-bottle" src="/art/02-messengers/messenger-bottle.webp" alt="" />
        <img class="courier flight-letter" src="/art/02-messengers/messenger-letter.webp" alt="" />
      </div>

      <!-- 信封背面与前袋分层，让真实动态从两层纸之间移出。 -->
      <div class="delivery-envelope envelope-back" aria-hidden="true">
        <div class="inner-fold"></div>
        <div class="inside-paper"></div>
      </div>
    </template>

    <Transition leave-active-class="previous-moment">
      <slot />
    </Transition>

    <template v-if="effect">
      <div class="delivery-envelope envelope-front" aria-hidden="true">
        <svg class="pocket" viewBox="0 0 240 156" fill="none">
          <defs>
            <linearGradient id="pocket-light" x2="0" y2="1">
              <stop stop-color="#fff4d6" />
              <stop offset="1" stop-color="#ffcd78" />
            </linearGradient>
          </defs>
          <path
            d="M4 14 L120 94 L236 14 V136 Q236 152 220 152 H20 Q4 152 4 136Z"
            fill="#ffe8b6"
            stroke="#fffaf2"
            stroke-width="7"
            stroke-linejoin="round"
          />
          <path
            d="M6 15 L120 93 L234 15 V136 Q234 150 220 150 H20 Q6 150 6 136Z"
            fill="#ffe7b5"
            stroke="#e59a4b"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
          <path
            d="M10 143 L106 79 Q120 69 134 79 L230 143 Q227 150 217 150 H23 Q13 150 10 143Z"
            fill="url(#pocket-light)"
            stroke="#e59a4b"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
        </svg>
        <svg class="envelope-lid" viewBox="0 0 240 156" fill="none">
          <path
            d="M7 14 Q8 5 22 5 H218 Q232 5 233 14 L133 88 Q120 98 107 88Z"
            fill="#ffebc3"
            stroke="#fffbf2"
            stroke-width="9"
            stroke-linejoin="round"
          />
          <path
            d="M7 14 Q8 5 22 5 H218 Q232 5 233 14 L133 88 Q120 98 107 88Z"
            fill="#fff0cc"
            stroke="#e69c48"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
          <path d="M22 13 H218" stroke="white" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" />
          <g fill="#533225">
            <ellipse cx="96" cy="38" rx="5.3" ry="7" />
            <ellipse cx="144" cy="38" rx="5.3" ry="7" />
          </g>
          <g fill="#ff9da3">
            <ellipse cx="77" cy="46" rx="10" ry="7" />
            <ellipse cx="163" cy="46" rx="10" ry="7" />
          </g>
        </svg>
        <svg class="heart-seal" viewBox="0 0 60 54">
          <path
            d="M30 50 C27 50 3 36 3 19 C3 3 22-2 30 11 C38-2 57 3 57 19 C57 36 33 50 30 50Z"
            fill="#ff7a78"
            stroke="#e1494e"
            stroke-width="4"
            stroke-linejoin="round"
          />
          <path d="M11 19 Q12 11 19 11" stroke="#ffe6da" stroke-width="5" stroke-linecap="round" fill="none" />
        </svg>
      </div>
      <div class="delivery-sparks" aria-hidden="true">
        <i v-for="n in 8" :key="n" :style="{ '--angle': n * 45 + 'deg' }"></i>
      </div>
      <button
        v-if="effect === 'arrival'"
        type="button"
        class="skip-delivery"
        :aria-label="$t('Skip')"
        @click="finish"
      ></button>
    </template>
  </div>
</template>

<style src="../styles/delivery.css"></style>
