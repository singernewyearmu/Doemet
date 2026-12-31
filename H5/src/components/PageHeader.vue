<script setup>
import { useRouter } from 'vue-router'
defineProps({ title: String, back: { type: String, default: '/' }, guides: Boolean })
const router = useRouter()
function goBack(fallback) {
  if (router.options.history.state?.back) router.back()
  else router.replace(fallback)
}
</script>

<template>
  <header class="page-header" :class="{ 'guides-header': guides }">
    <button data-page-back class="icon" :aria-label="$t('Back')" @click="goBack(back)">
      <img v-if="guides" src="/assets/back-guides.svg" alt="" />
      <img v-else src="/assets/back.svg" alt="" />
    </button>
    <h1>{{ $t(title) }}</h1>
    <slot />
  </header>
</template>
