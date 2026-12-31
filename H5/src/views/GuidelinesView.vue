<script setup>
import PolicyLinks from '../components/PolicyLinks.vue'
import { useRouter } from 'vue-router'
import PageHeader from '../components/PageHeader.vue'
import { setConsent, consentError, consent } from '../services/consent.js'
const router = useRouter()
function agree() {
  setConsent(true)
  if (!consent.value) return
  router.push('/login')
}
</script>

<template>
  <main class="page guidelines">
    <PageHeader
      title="Community guidelines"
      :back="$route.meta.private ? '/account/settings' : '/welcome'"
      guides
    />
    <div class="rules">
      <article>
        <h2>{{ $t('Be kind') }}</h2>
        <p>{{ $t('No hate, harassment, threats, sexual content, exploitation or scams. Respect privacy.') }}</p>
      </article>
      <article>
        <h2>{{ $t('Connect first') }}</h2>
        <p>{{ $t('Private letters are available to connected pen pals.') }}</p>
      </article>
      <article>
        <h2>{{ $t('Report or block') }}</h2>
        <p>
          {{ $t('Tap the three dots on a post or profile to report it or block the user. Email us for help or to appeal a decision.') }}
        </p>
      </article>
    </div>
    <footer>
      <p>{{ $t('18+ only ·') }} <PolicyLinks /></p>
      <p class="error" v-if="consentError">{{ $t('Please enable local storage to continue.') }}</p>
      <button v-if="!$route.meta.private" class="primary" @click="agree">{{ $t('Agree & continue') }}</button>
    </footer>
  </main>
</template>
