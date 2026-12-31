<script setup>
import { computed } from 'vue'
import { isPendingBottle } from '../services/content.js'
import LoadState from './LoadState.vue'
import MediaImage from './MediaImage.vue'

const props = defineProps({ entries: Array, busy: Boolean, problem: String })
defineEmits(['retry'])
// 只有自己的待审瓶可以出现在公开区上方，它不计入已公开内容。
const pending = computed(() => props.entries.find(isPendingBottle))
const published = computed(() => props.entries.filter(item => item.status === 'published'))
</script>

<template>
  <div class="bottle-shelf-intro">
    <div>
      <h2>{{ $t('Public bottles') }}</h2>
      <p>{{ $t('Signed notes. Shared interests.') }}</p>
    </div>
    <RouterLink class="icon glass" to="/write?carrier=bottle" :aria-label="$t('Write a bottle')">
      <img class="line-icon" src="/art/08-ui-icons/pen-line.svg" alt="" />
    </RouterLink>
  </div>
  <LoadState :busy="busy && !entries.length" :problem="problem" @retry="$emit('retry')" />
  <RouterLink v-if="pending" class="list-row pending-row" :to="'/letter/' + pending.id + '?box=mine'">
    <img src="/art/02-messengers/messenger-bottle.webp" width="44" height="44" alt="" />
    <span class="grow">
      <b>{{ $t('Your bottle') }}</b>
      <small>{{ $t(pending.topic) }} · {{ $t(pending.isDelayed ? 'Delayed' : 'Pending') }}</small>
    </span>
    <img src="/assets/next.svg" alt="" />
  </RouterLink>
  <RouterLink
    v-for="item in published"
    :key="item.id"
    class="bottle-shelf-card"
    :to="'/letter/' + item.id + '?box=bottles'"
  >
    <span class="cover-image" :class="{ attached: item.mediaId }">
      <MediaImage v-if="item.mediaId" :id="item.mediaId" size="thumb" />
      <img v-else src="/art/02-messengers/messenger-bottle.webp" width="60" height="60" alt="" />
    </span>
    <span class="grow">
      <b>{{ $t(item.topic) }}</b>
      <small>{{ $t('By {name}').replace('{name}', item.displayName) }}</small>
    </span>
    <img src="/assets/next.svg" alt="" />
  </RouterLink>
  <section v-if="!published.length && !problem && (!busy || pending)" class="empty bottles-empty">
    <img src="/art/02-messengers/messenger-bottle.webp" width="72" height="72" alt="" />
    <h2>{{ $t('No bottles here yet') }}</h2>
    <p>{{ $t('Share a thought of your own.') }}</p>
  </section>
</template>

<style scoped>
.bottle-shelf-intro,
.bottle-shelf-card {
  display: flex;
  align-items: center;
}
.bottle-shelf-intro {
  justify-content: space-between;
  gap: 12px;
  margin: 24px 0 20px;
}
.bottle-shelf-intro h2 {
  margin-bottom: 8px;
  font-size: 22px;
  letter-spacing: -0.7px;
}
.bottle-shelf-intro p {
  font-size: 13px;
  color: #c8bbd0;
}
.pending-row {
  gap: 12px;
  min-height: 88px;
  padding-block: 12px;
  margin-bottom: 12px;
}
.bottle-shelf-card {
  gap: 16px;
  padding: 16px;
  border-radius: 20px;
  background: #292137;
  color: white;
}
.bottle-shelf-card + .bottle-shelf-card {
  margin-top: 12px;
}
.cover-image {
  display: grid;
  place-items: center;
  flex: none;
  width: 80px;
  height: 96px;
  overflow: hidden;
  border-radius: 12px;
  background: #352c46;
}
.cover-image.attached :deep(img) {
  width: 80px;
  height: 96px;
  object-fit: cover;
}
.grow small {
  display: block;
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.45;
  color: #c9bdd4;
}
:root[dir='rtl'] .bottle-shelf-card > img {
  transform: scaleX(-1);
}
.pending-row > img:first-child {
  transform: none;
}
</style>
