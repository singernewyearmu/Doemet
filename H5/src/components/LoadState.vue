<script setup>
defineProps({ busy: Boolean, problem: String })
defineEmits(['retry'])
</script>

<template>
  <div v-if="busy || problem" class="load-state" role="status">
    <span v-if="busy" class="spinner" :aria-label="$t('Loading')"></span>
    <template v-else
      ><p>{{ $t(problem) }}</p>
      <button class="text-button" @click="$emit('retry')">{{ $t('Try again') }}</button></template
    >
  </div>
  <slot v-else />
</template>
