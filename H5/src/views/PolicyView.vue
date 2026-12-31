<script setup>
import { useRoute, useRouter } from 'vue-router'
import PolicyContent from '../components/PolicyContent.vue'
import PageHeader from '../components/PageHeader.vue'
const privacy = useRoute().name === 'privacy'
const router = useRouter()

function closePolicy() {
  if (router.options.history.state?.back) router.back()
  else router.replace('/login')
}
</script>

<template>
  <main class="page policy">
    <PageHeader :title="privacy ? 'Privacy policy' : 'Terms of service'" back="/login" />
    <PolicyContent :privacy="privacy" @close="closePolicy" />
  </main>
</template>
