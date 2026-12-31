<script setup>
import PolicyLinks from '../components/PolicyLinks.vue'
import { computed, inject, onDeactivated, onBeforeUnmount, ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { authenticate, errorText } from '../services/api.js'
import { consent } from '../services/consent.js'
import { useRegistration } from '../services/onboarding.js'
const router = useRouter()
const moveStep = inject('moveStep')
const email = ref('')
const password = ref('')
const name = ref('')
const adult = ref(false)
const stage = ref('email')
const busy = ref(false)
const { registered, enterSetup } = useRegistration()
const locked = computed(() => busy.value || registered.value)
const error = ref('')
const reveal = ref(false)
const passwordInput = ref(null)
let controller
function back() {
  if (registered.value || (stage.value === 'register' && busy.value)) return
  if (busy.value) {
    controller.abort()
    return
  }
  if (stage.value === 'email') {
    if (router.options.history.state?.back === '/login') router.back()
    else router.replace('/login')
  } else changeStage('email')
}
async function changeStage(value) {
  if (locked.value) return
  const previous = stage.value
  error.value = ''
  password.value = ''
  reveal.value = false
  stage.value = value
  if (value === 'email') moveStep('pop')
  else if (previous === 'email') moveStep('push')
  else moveStep('switch')
  await nextTick()
  if (value === 'login') passwordInput.value?.focus()
}
async function submit() {
  if (busy.value || !consent.value) return
  error.value = ''
  const address = email.value.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
    error.value = 'Enter a valid email address.'
    return
  }
  if (stage.value === 'email') return changeStage('login')
  if (!registered.value && !password.value) {
    error.value = 'Enter your password.'
    return
  }
  const body = { email: address, password: password.value }
  if (stage.value === 'register' && !registered.value) {
    if (password.value.trim().length < 8) {
      error.value = 'Use at least 8 characters for your password.'
      return
    }
    if (!adult.value) {
      error.value = 'Please confirm you are 18 or older.'
      return
    }
    body.adultConfirmed = true
    if (name.value.trim()) body.displayName = name.value.trim()
  }
  busy.value = true
  controller = new AbortController()
  const signal = controller.signal
  try {
    if (!registered.value) await authenticate(stage.value, body, signal)
    if (signal.aborted) return
    if (stage.value === 'register') {
      reveal.value = false
      await enterSetup(signal)
    } else {
      await router.replace('/discover')
    }
  } catch (reason) {
    if (registered.value) password.value = ''
    if (!signal.aborted) error.value = errorText(reason)
  } finally {
    busy.value = false
  }
}
function cleanUp() {
  controller?.abort()
  registered.value = false
  password.value = ''
  reveal.value = false
}
onDeactivated(cleanUp)
onBeforeUnmount(cleanUp)
</script>

<template>
  <main class="page auth-form">
    <header>
      <button
        :data-page-back="locked ? null : ''"
        class="icon back"
        :disabled="stage === 'register' && locked"
        :aria-label="$t(busy && stage === 'login' ? 'Cancel' : 'Back')"
        @click="back"
      >
        ←
      </button>
    </header>
    <form novalidate @input="error = ''" @submit.prevent="submit">
      <h1 v-if="stage === 'email'">{{ $t('Your email.') }}</h1>
      <h1 v-else-if="stage === 'login'">{{ $t('Welcome back.') }}</h1>
      <h1 v-else>{{ $t('Create an account.') }}</h1>
      <p v-if="stage === 'email'">{{ $t('We’ll use it to sign you in and keep your account safe.') }}</p>
      <p v-else>
        <bdi>{{ email }}</bdi>
        <button type="button" class="link" :disabled="locked" @click="back">{{ $t('Change') }}</button>
      </p>
      <label v-if="stage === 'email'"
        >{{ $t('Email address') }}
        <input
          v-model="email"
          enterkeyhint="next"
          type="email"
          dir="ltr"
          name="email"
          autocomplete="email"
          inputmode="email"
          autocapitalize="off"
          :spellcheck="false"
          maxlength="190"
          placeholder="you@example.com"
        />
      </label>
      <template v-else>
        <label v-if="stage === 'register'"
          >{{ $t('Nickname (optional)') }}
          <input
            v-model="name"
            maxlength="50"
            autocomplete="nickname"
            :disabled="locked"
            :placeholder="$t('Your name')"
          />
        </label>
        <label for="password">{{ $t('Password') }}</label>
        <div class="password-field">
          <input
            ref="passwordInput"
            v-model="password"
            id="password"
            :type="reveal ? 'text' : 'password'"
            name="password"
            :autocomplete="stage === 'login' ? 'current-password' : 'new-password'"
            maxlength="128"
            :disabled="locked"
            :placeholder="$t(stage === 'login' ? 'Your password' : 'At least 8 characters')"
          />
          <button
            type="button"
            class="icon"
            :disabled="locked"
            :aria-label="$t(reveal ? 'Hide password' : 'Show password')"
            @pointerdown.prevent
            @click="reveal = !reveal"
          >
            <img
              class="line-icon"
              :src="reveal ? './art/08-ui-icons/eye-off.svg' : './art/08-ui-icons/eye.svg'"
              alt=""
            />
          </button>
        </div>
        <label v-if="stage === 'register'" class="tick"
          ><input v-model="adult" type="checkbox" :disabled="locked" />{{ $t('I am 18 or older') }}</label
        >
      </template>
      <p v-if="error" class="error" role="alert">{{ $t(error) }}</p>
      <button class="primary" :disabled="busy" :aria-busy="busy">
        <span v-if="busy" class="spinner" role="status" :aria-label="$t('Loading')"></span>
        <template v-else-if="registered">{{ $t('Try again') }}</template>
        <template v-else>{{
          $t({ email: 'Continue', login: 'Sign in', register: 'Create account' }[stage])
        }}</template>
      </button>
      <button
        v-if="stage === 'login'"
        class="text-button"
        type="button"
        :disabled="busy"
        @click="changeStage('register')"
      >
        {{ $t('Create a new account') }}
      </button>
      <button
        v-if="stage === 'register'"
        class="text-button"
        type="button"
        :disabled="locked"
        @click="changeStage('login')"
      >
        {{ $t('I already have an account') }}
      </button>
    </form>
    <footer :inert="busy">{{ $t('By continuing, you agree to our') }} <PolicyLinks sentence />.</footer>
  </main>
</template>
