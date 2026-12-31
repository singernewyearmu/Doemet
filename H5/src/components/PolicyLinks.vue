<script setup>
import { nextTick, ref } from 'vue'
import PolicyContent from './PolicyContent.vue'
defineProps({ sentence: Boolean })
const dialog = ref(null)
const privacy = ref(false)

async function showPolicy(kind) {
  privacy.value = kind === 'privacy'
  await nextTick()
  dialog.value.showModal()
  dialog.value.scrollTop = 0
}
</script>

<template>
  <button class="policy-link" type="button" @click="showPolicy('terms')">{{ $t('Terms') }}</button>
  <span>{{ sentence ? $t('and acknowledge our') : '&' }}</span>
  <button class="policy-link" type="button" @click="showPolicy('privacy')">{{ $t('Privacy Policy') }}</button>
  <Teleport to="body">
    <dialog class="policy policy-dialog" ref="dialog" aria-labelledby="policy-title">
      <header class="row">
        <h2 id="policy-title">{{ $t(privacy ? 'Privacy policy' : 'Terms of service') }}</h2>
        <button type="button" class="icon" autofocus :aria-label="$t('Close')" @click="dialog.close()">
          <img class="line-icon" src="/art/08-ui-icons/x.svg" alt="" />
        </button>
      </header>
      <PolicyContent :privacy="privacy" @close="dialog.close()" />
    </dialog>
  </Teleport>
</template>
