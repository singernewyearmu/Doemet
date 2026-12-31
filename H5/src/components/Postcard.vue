<script setup>
import { ref, watch } from 'vue'
import { paperBackground } from '../services/content.js'
import MediaImage from './MediaImage.vue'
const props = defineProps({
  item: { type: Object, required: true },
  guide: Boolean,
  hiddenCard: Boolean,
  letterFirst: Boolean
})
const front = ref(!!props.item.mediaId && !props.letterFirst)
watch(
  () => props.item.mediaId,
  (value) => (front.value = !!value && !props.letterFirst)
)
function flip(event) {
  if (event.target.closest('.retry-photo')) return
  if (props.item.mediaId) front.value = !front.value
}
</script>
<template>
  <div class="card-view">
    <div v-if="$slots.default || item.mediaId" class="row card-header">
      <slot />
      <button v-if="item.mediaId && !hiddenCard" class="pill flip" @click="flip">
        <img class="line-icon" src="/art/08-ui-icons/rotate-cw.svg" alt="" />
        {{ $t(front ? 'View letter' : 'View photo') }}
      </button>
    </div>
    <div v-if="!hiddenCard" class="postcard" :class="{ turned: !front, guide }" @click="flip">
      <div v-if="item.mediaId" class="face photo" :aria-hidden="!front">
        <MediaImage :id="item.mediaId" /><img
          v-if="guide"
          class="hand"
          src="/art/04-illustrations/tap-to-flip-hand.png"
          :alt="$t('Tap to flip')"
        />
      </div>
      <div
        class="face paper"
        :class="item.paper"
        :style="{ backgroundImage: paperBackground(item.paper) }"
        :aria-hidden="front"
      >
        <div dir="auto" :tabindex="front ? -1 : 0">{{ item.body }}</div>
      </div>
    </div>
  </div>
</template>
