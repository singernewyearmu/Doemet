<script setup>
import { native } from '../services/native.js'
import PolicyLinks from '../components/PolicyLinks.vue'
import { ref, onDeactivated, onBeforeUnmount } from 'vue'
import { lang } from '../services/language.js'
import { useRouter } from 'vue-router'
import BrandMark from '../components/BrandMark.vue'
import { consent, setConsent, consentError } from '../services/consent.js'
import { appleAccount, errorText } from '../services/api.js'
import { useRegistration } from '../services/onboarding.js'
const router = useRouter()
const appleNotice = ref()
const registration = ref()
const adult = ref(false)
const appleError = ref('')
let controller

const authorizing = ref(false)
const { registered, enterSetup } = useRegistration()
function cancelAuthorization() {
  controller?.abort()
  registered.value = false
  adult.value = false
  appleNotice.value?.close()
  registration.value?.close()
}
onDeactivated(cancelAuthorization)
onBeforeUnmount(cancelAuthorization)

async function appleSignIn(register = false) {
  if (!consent.value || authorizing.value) return
  if (register && !adult.value) return
  appleError.value = ''
  if (!native) return appleNotice.value.showModal()
  controller = new AbortController()
  const signal = controller.signal
  authorizing.value = true
  try {
    if (registered.value) {
      await enterSetup(signal)
      return
    }
    const result = await appleAccount(register ? 'register' : 'login', signal, adult.value)
    if (signal.aborted) return
    if (result.registrationRequired) {
      adult.value = false
      registration.value.showModal()
      return
    }
    if (register) {
      await enterSetup(signal)
      return
    }
    registration.value?.close()
    await router.replace('/discover')
  } catch (error) {
    if (signal.aborted || error.code === 'CANCELLED') return
    if (registered.value) {
      appleError.value = errorText(error)
      return
    }
    registration.value?.close()
    if (error.code !== 'UNAVAILABLE') appleError.value = errorText(error)
    appleNotice.value?.showModal()
  } finally {
    authorizing.value = false
  }
}

function continueWithEmail() {
  if (!consent.value) return
  appleNotice.value.close()
  router.push('/email')
}
</script>

<template>
  <main class="page login">
    <BrandMark variant="login" />
    <div class="login-body">
      <h1>{{ $t('Good things') }}<br />{{ $t('take their time') }}<span>.</span></h1>
      <p>{{ $t('New friends. Thoughtful letters.') }}</p>

      <div class="login-actions">
        <!-- 交接包提供英阿两套 Apple 原图，本机预览不签发模拟登录凭证。 -->
        <button class="apple-button" :aria-busy="authorizing" :disabled="!consent || authorizing" @click="appleSignIn()">
          <img
            :src="'/art/09-system-controls/apple-continue-' + lang + '.png'"
            :alt="$t('Continue with Apple')"
          />
        </button>
        <button class="primary email-button" :disabled="!consent || authorizing" @click="continueWithEmail">
          {{ $t('Continue with email') }}
        </button>
      </div>
      <div class="legal">
        <label
          ><input
            type="checkbox"
            :aria-label="$t('Accept the Terms and Privacy Policy')"
            :checked="consent"
            @change="setConsent($event.target.checked)"
        /></label>
        <PolicyLinks />
      </div>
      <p v-if="consentError" class="error" role="alert">{{ $t('Please enable local storage to continue.') }}</p>
    </div>
    <dialog
      ref="registration"
      aria-labelledby="apple-registration-title"
      @cancel.prevent="!authorizing && !registered && cancelAuthorization()"
    >
      <h2 id="apple-registration-title">{{ $t('Create an account.') }}</h2>
      <p>{{ $t('Create a new Doemet account with Apple?') }}</p>
      <label class="apple-adult"><input v-model="adult" type="checkbox" :disabled="authorizing || registered" />
        {{ $t('I am 18 or older') }}</label>
      <p v-if="appleError" class="error" role="alert">{{ $t(appleError) }}</p>
      <button
        class="primary"
        :disabled="!adult || authorizing || !consent"
        :aria-busy="authorizing"
        @click="appleSignIn(true)"
      >
        <span v-if="authorizing" class="spinner" role="status" :aria-label="$t('Loading')"></span>
        <template v-else>{{ $t(registered ? 'Try again' : 'Create account') }}</template>
      </button>
      <button v-if="!authorizing && !registered" class="text-button" @click="cancelAuthorization">
        {{ $t('Cancel') }}
      </button>
    </dialog>
    <dialog ref="appleNotice" aria-labelledby="apple-notice-title">
      <h2 id="apple-notice-title">{{ $t('Sign-in unavailable') }}</h2>
      <p>
        {{
          $t(appleError || 'Apple sign-in is unavailable here. You can sign in or create an account with email.')
        }}
      </p>
      <button class="primary" :disabled="!consent" @click="continueWithEmail">
        {{ $t('Continue with email') }}
      </button>
      <button class="text-button" @click="appleNotice.close()">{{ $t('Cancel') }}</button>
    </dialog>
  </main>
</template>
