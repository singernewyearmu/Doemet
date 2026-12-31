<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ message: String, name: String, photo: String, source: DOMRect })
const emit = defineEmits(['finish'])
const paperStart = ref()
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let fallback

function finish() {
  emit('finish')
}

onMounted(() => {
  if (reducedMotion.matches) return finish()
  // 以输入框的实际中心为起点。键盘收起后，终点跟随当前可视区域重新居中。
  const start = props.source
  const paper = paperStart.value
  const target = paper.getBoundingClientRect()
  paper.style.setProperty('--from-x', start.left + start.width / 2 - target.left - target.width / 2 + 'px')
  paper.style.setProperty('--from-y', start.top + start.height / 2 - target.top - target.height / 2 + 'px')
  paper.style.setProperty('--from-width', start.width / target.width)
  paper.style.setProperty('--from-height', start.height / target.height)
  reducedMotion.addEventListener('change', finish)
  // 切到后台或系统中断动画时，避免页面一直无法操作。
  fallback = setTimeout(finish, 3100)
})

onBeforeUnmount(() => {
  clearTimeout(fallback)
  reducedMotion.removeEventListener('change', finish)
})
</script>

<template>
  <div class="intro-delivery" @animationend.self="finish">
    <div class="intro-sky" aria-hidden="true">
      <svg class="trails" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
        <path d="M21 50 Q11 26 50 19 M71 66 C83 56 90 30 50 19" stroke="#ffca84" />
        <path d="M78 50 Q87 28 50 19 M28 65 C9 52 10 35 50 19" stroke="#c5fff1" />
      </svg>
      <div class="destination">
        <img v-if="photo" :src="photo" alt="" />
        <span v-else>{{ name.slice(0, 1) }}</span>
        <i v-for="n in 8" :key="n" :style="{ '--angle': n * 45 + 'deg' }"></i>
      </div>

      <!-- 每一折只显示整张信纸的对应部分，翻面后不会出现倒置的文字。 -->
      <div ref="paperStart" class="paper-start">
        <div class="note" :class="{ compact: message.length > 140 }">
          <div v-for="part in ['top', 'middle', 'bottom']" :key="part" class="fold" :class="part">
            <div class="paper-face">
              <div class="ink">
                <strong>{{ $t('To {name}').replace('{name}', name) }}</strong>
                <div dir="auto">{{ message }}</div>
              </div>
            </div>
            <div class="reverse"></div>
          </div>
          <svg class="seal" viewBox="0 0 48 44" fill="none">
            <path
              d="M24 41Q2 27 2 14C2 2 16 -2 24 9C32 -2 46 2 46 14Q46 27 24 41Z"
              fill="#ff7879"
              stroke="#d74755"
              stroke-width="3"
              stroke-linejoin="round"
            />
            <path d="M9 14Q10 8 16 9" stroke="#ffe6dc" stroke-width="4" stroke-linecap="round" />
          </svg>
        </div>
      </div>

      <div class="escort">
        <img class="pigeon" src="/art/02-messengers/messenger-pigeon.webp" alt="" />
        <img class="bat" src="/art/02-messengers/messenger-bat.webp" alt="" />
        <img class="whisper" src="/art/02-messengers/messenger-whisper.webp" alt="" />
        <img class="bottle" src="/art/02-messengers/messenger-bottle.webp" alt="" />
        <img class="letter" src="/art/02-messengers/messenger-letter.webp" alt="" />
      </div>
      <div class="sent">{{ $t('Request sent') }}</div>
    </div>
    <button type="button" :aria-label="$t('Skip')" @click="finish"></button>
  </div>
</template>

<style scoped src="../styles/introduction.css"></style>
