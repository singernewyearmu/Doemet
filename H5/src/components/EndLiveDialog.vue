<script setup>
import { ref } from 'vue'

defineProps({ busy: Boolean, problem: String })
defineEmits(['end'])
const dialog = ref()
defineExpose({
  open: () => dialog.value.showModal(),
  close: () => dialog.value?.close()
})
</script>

<template>
  <dialog ref="dialog" class="end-confirm" aria-labelledby="end-live-heading" @cancel="busy && $event.preventDefault()">
    <h2 id="end-live-heading">{{ $t('End this live?') }}</h2>
    <p>{{ $t('Everyone will be disconnected.') }}</p>
    <p v-if="problem" role="alert" class="error">{{ $t(problem) }}</p>
    <button class="primary" :disabled="busy" @click="$emit('end')">{{ $t('End live') }}</button>
    <button class="text-button" :disabled="busy" @click="dialog.close()">{{ $t('Cancel') }}</button>
  </dialog>
</template>

<style scoped>
.end-confirm {
  width: min(327px, calc(100vw - 2 * var(--inset)));
  border: 1px solid #64496f;
  border-radius: 24px;
  background: #261d35;
  padding: 20px;
  text-align: center;
  color: #fff;
  box-shadow: none;
}
.end-confirm::backdrop {
  background: #090419ab;
  backdrop-filter: none;
}
h2 {
  line-height: 28px;
}
p {
  margin: 10px 0 0;
  line-height: 21px;
  color: #dacde2;
}
.primary {
  margin-top: 24px;
  background: #cf254b;
}
.text-button {
  margin: 8px auto 0;
  color: white;
  font-weight: 400;
}
</style>
