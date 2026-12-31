<script setup>
import { inject, ref, reactive, onMounted, computed, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, user, logout } from '../services/api.js'
import { lang } from '../services/language.js'
import { caption, upload } from '../services/content.js'
import { useTask } from '../services/task.js'
import { loadProfileData } from '../services/onboarding.js'
import MediaImage from '../components/MediaImage.vue'
import LoadState from '../components/LoadState.vue'
import PageHeader from '../components/PageHeader.vue'
const router = useRouter()
const moveStep = inject('moveStep')
const setup = useRoute().name === 'setup'
const updates = inject('pageUpdates')
const hiddenLabel = setup ? 'Hidden' : 'Only me'
const step = ref(setup ? -1 : 0)
const titles = ['Hello, you.', 'Your world.', 'A little in common.']
const fields = { school: 'School', study: 'Field of study', occupation: 'Occupation', languages: 'Languages' }
const interestOrder = ['photography', 'music', 'books', 'travel', 'nature', 'art', 'winter', 'vintage', 'coffee', 'slow living']
const fieldHints = {
  school: 'School or university',
  study: 'What you study',
  occupation: 'What you do',
  languages: 'English, Arabic…'
}
const genderNames = { hidden: 'Not shown', woman: 'Woman', man: 'Man', 'non-binary': 'Nonbinary', custom: 'Self-described' }
const { busy, problem, run, cancel } = useTask()
const form = reactive({
  displayName: '',
  bio: '',
  interestIds: [],
  avatarId: null,
  birthday: '',
  showAge: false,
  gender: 'hidden',
  genderText: '',
  school: '',
  showSchool: false,
  study: '',
  occupation: '',
  languages: '',
  belief: '',
  askMe: ''
})
const interests = ref({})
const ready = ref(false)
const page = ref()
const confirmation = ref()
const photoActions = ref()
const photoFile = ref()
const locked = ref(false)
let revision = 0,
  confirmedFinish = false
const age = computed(() => {
  if (!form.birthday) return null
  const today = new Date().toISOString().slice(0, 10)
  return (
    Number(today.slice(0, 4)) -
    Number(form.birthday.slice(0, 4)) -
    Number(today.slice(5) < form.birthday.slice(5))
  )
})
function populate(me, config, saved) {
  interests.value = config.interests
  if (!setup) {
    // 原生桥接传递的字典没有固定顺序。按 s351 排序，只展示服务端实际下发的选项。
    const ordered = {}
    for (const key of interestOrder) {
      if (Object.hasOwn(config.interests, key)) ordered[key] = config.interests[key]
    }
    interests.value = { ...ordered, ...config.interests }
  }
  const values = { ...me.attributes, ...me, ...saved.draft }
  for (const key in form) form[key] = values[key] ?? form[key]
  locked.value = !!me.birthday
  revision = saved.revision || 0
  if (revision) step.value = saved.draft?.setupStep ?? 0
  ready.value = true
}

function load() {
  run(async (signal) => {
    const me = user.value
    const { config, saved } = await loadProfileData(setup, signal)
    if (signal.aborted) return
    if (saved.completedAt) {
      user.value = await api('users/me', { signal })
      return router.replace('/discover')
    }
    populate(me, config, saved)
  })
}

// 注册页预取的资料只交给同一账号的首次设置页，首帧直接显示内容。
const initial = updates.profileSetup.value
if (setup) updates.profileSetup.value = undefined
if (setup && initial && initial.userId === user.value?.id && !initial.saved.completedAt) {
  populate(user.value, initial.config, initial.saved)
} else {
  onMounted(load)
}
function pick(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (file)
    run(async (signal) => {
      form.avatarId = await upload(file, signal, 'avatar')
    })
}
async function go(index) {
  problem.value = ''
  const forward = index > step.value
  step.value = index
  moveStep(forward ? 'push' : 'pop')
  await nextTick()
  if (forward) page.value.scrollTop = 0
}
function leave() {
  run(async (signal) => {
    await logout(signal)
    router.replace('/login')
  })
}
function save(finish, confirmed = false) {
  if (age.value !== null && (age.value < 18 || age.value > 120)) {
    problem.value = 'Only adults aged 18 or over may join.'
    return
  }
  if (form.birthday && !locked.value && !confirmed) {
    confirmedFinish = finish
    confirmation.value.showModal()
    return
  }
  run(async (signal) => {
    const body = {
      ...form,
      displayName: form.displayName.trim() || user.value.displayName,
      locale: lang.value,
      setupStep: Math.min(2, step.value + 1),
      revision
    }
    if (!setup) {
      user.value = await api('users/me', { method: 'PATCH', signal, body })
      if (router.options.history.state?.back) router.back()
      else router.replace('/profile')
      return
    }
    const saved = await api(finish ? 'onboarding/complete' : 'onboarding/draft', { signal, body })
    if (!finish) {
      revision = saved.revision
      locked.value = !!body.birthday
      return go(step.value + 1)
    }
    user.value = saved.id ? saved : await api('users/me', { signal })
    router.replace('/discover')
  })
}
</script>
<template>
  <main class="page stack setup" :class="{ 'edit-profile': !setup }" ref="page">
    <header v-if="setup" class="page-header">
      <button
        class="icon back"
        :data-page-back="step >= 0 ? '' : null"
        :aria-label="$t('Back')"
        :disabled="busy"
        @click="step < 0 ? leave() : go(step - 1)"
      >
        ←
      </button>
      <h1 v-if="step >= 0">{{ $t('Set up your profile') }}</h1>
      <button v-if="step >= 0" class="link" :disabled="busy" @click="save(true)">{{ $t('Skip') }}</button>
    </header>
    <PageHeader v-else title="Edit profile" back="/profile" />
    <LoadState v-if="!ready" :busy="busy" :problem="problem" @retry="load" />
    <template v-else-if="step < 0">
      <img class="intro-art" src="/art/04-illustrations/profile-incomplete.png" alt="" />
      <h1>{{ $t('A little about you.') }}</h1>
      <p class="hint">{{ $t('Add a bio and interests now, or come back later.') }}</p>
      <section class="panel">
        <strong>{{ $t('Your details, your choice') }}</strong>
        <p>{{ $t('School and work are optional. Edit anytime.') }}</p>
      </section>
      <button class="primary push" :disabled="busy" @click="go(0)">{{ $t('Continue') }}</button
      ><button class="text-button" :disabled="busy" @click="save(true)">{{ $t('Skip for now') }}</button>
    </template>
    <template v-else>
      <div v-if="setup" class="row">
        <div>
          <div class="steps"><i v-for="n in 3" :key="n" :class="{ done: n <= step + 1 }"></i></div>
          <h2>{{ $t(titles[step]) }}</h2>
        </div>
        <img
          :src="'./art/02-messengers/messenger-' + ['pigeon', 'letter', 'whisper'][step] + '.webp'"
          width="40"
          alt=""
        />
      </div>
      <fieldset v-if="!setup || step === 0" class="profile-sheet stack" :disabled="busy">
        <h2 v-if="!setup" class="row">
          {{ $t('The basics') }}<img src="/assets/pigeon.png" width="38" height="38" alt="" />
        </h2>
        <div class="row">
          <div class="portrait-picker">
            <MediaImage size="thumb" v-if="form.avatarId" :id="form.avatarId" />
            <span v-else><img src="/art/02-messengers/messenger-pigeon.webp" alt="" /></span>
            <button
              type="button"
              :aria-label="$t(form.avatarId ? 'Change photo' : 'Add photo')"
              @click="form.avatarId ? photoActions.showModal() : photoFile.click()"
            >
              {{ $t('Photo') }}
            </button>
            <input
              ref="photoFile"
              hidden
              type="file"
              data-purpose="avatar"
              accept="image/jpeg,image/png,image/webp"
              @change="pick"
            />
          </div>
          <label class="grow">
            {{ $t('Name') }}
            <input v-model="form.displayName" maxlength="50" dir="auto" :placeholder="setup ? null : $t('Your name')" />
          </label>
        </div>
        <label>
          {{ $t('A little about you') }}
          <textarea
            rows="2"
            v-model="form.bio"
            dir="auto"
            maxlength="320"
            :placeholder="setup ? null : $t('Books, late walks, little joys…')"
          ></textarea>
        </label>
        <label>
          {{ $t('Birthday') }}
          <input v-if="!setup && locked" type="text" :value="form.birthday" dir="ltr" readonly />
          <input v-else type="date" v-model="form.birthday" :disabled="locked" />
        </label>
        <small v-if="setup" class="birthday-note">{{ $t('Private. Contact support to correct it.') }}</small>
        <small v-else class="birthday-note">{{ $t(locked ? 'Private.' : 'Private. 18+ only.') }}</small>
        <div class="row age-visibility">
          <span>{{ $t('Age') }} <b>{{ age ?? '—' }}</b></span>
          <button
            class="pill"
            :aria-label="$t('Show age on profile')"
            :aria-pressed="form.showAge"
            :disabled="!form.birthday"
            @click="form.showAge = !form.showAge"
          >
            {{ $t(form.showAge ? 'Public' : hiddenLabel) }}
          </button>
        </div>
        <label>
          <span class="row">{{ $t('Gender') }}<small>{{ $t('Optional') }}</small></span>
          <select v-model="form.gender">
            <option v-for="(label, key) in genderNames" :value="key" :key="key">
              {{ $t(setup ? caption(key) : label) }}
            </option>
          </select>
        </label>
        <input
          v-if="form.gender === 'custom'"
          v-model="form.genderText"
          maxlength="50"
          :placeholder="$t('Your gender')"
        />
      </fieldset>
      <fieldset v-if="!setup || step === 1" class="profile-sheet stack" :disabled="busy">
        <h2 v-if="!setup" class="row">
          {{ $t('Study & work') }}<img src="/assets/letter.png" width="38" height="38" alt="" />
        </h2>
        <div v-for="(label, key) in fields" :key="key">
          <div class="row">
            <label :for="key">{{ $t(label) }}</label>
            <small>{{ $t('Optional') }}</small>
            <button
              v-if="key === 'school'"
              class="pill"
              :aria-label="$t('Show school on profile')"
              :aria-pressed="form.showSchool"
              @click="form.showSchool = !form.showSchool"
            >
              {{ $t(form.showSchool ? 'Public' : hiddenLabel) }}
            </button>
          </div>
          <input
            :id="key"
            v-model="form[key]"
            :maxlength="key === 'languages' ? 100 : 80"
            :placeholder="setup ? null : $t(fieldHints[key])"
            dir="auto"
          />
        </div>
        <small v-if="setup" class="public-note">{{ $t('Study, work and languages are public when filled in.') }}</small>
      </fieldset>
      <fieldset v-if="!setup || step === 2" class="profile-sheet stack" :disabled="busy">
        <h2 v-if="!setup" class="row">
          {{ $t('Interests & outlook') }}<img src="/assets/whisper.png" width="38" height="38" alt="" />
        </h2>
        <div class="row">
          <b>{{ $t('Interests') }}</b><small>{{ $t('At least 1') }}</small>
        </div>
        <div class="chips">
          <label
            v-for="(emoji, key) in interests"
            :key="key"
            class="pill"
            :class="{ chosen: form.interestIds.includes(key) }"
          >
            <input type="checkbox" v-model="form.interestIds" :value="key" />
            <span aria-hidden="true">{{ emoji }}</span>{{ $t(caption(key)) }}
          </label>
        </div>
        <label>
          <span class="row">{{ $t('I believe…') }}<small>{{ $t('Optional') }}</small></span>
          <textarea
            v-model="form.belief"
            maxlength="500"
            rows="2"
            dir="auto"
            :placeholder="setup ? null : $t('A small thought you live by')"
          ></textarea>
        </label>
        <label>
          <span class="row">{{ $t('Ask me about…') }}<small>{{ $t('Optional') }}</small></span>
          <textarea
            v-model="form.askMe"
            maxlength="500"
            rows="2"
            dir="auto"
            :placeholder="setup ? null : $t('Your favourite thing to talk about')"
          ></textarea>
        </label>
        <small class="public-note">{{ $t('Public profile details') }}</small>
      </fieldset>
    </template>
    <p v-if="problem && ready" class="error" role="alert">{{ $t(problem) }}</p>
    <button v-if="busy && (!setup || ready)" class="text-button" @click="cancel">{{ $t('Cancel') }}</button>
    <button v-if="ready && step >= 0" class="primary" :disabled="busy" @click="save(!setup || step === 2)">
      {{ $t(setup && step < 2 ? 'Continue' : 'Save profile') }}
    </button>
    <dialog ref="photoActions" :aria-label="$t('Photo')">
      <h2>{{ $t('Photo') }}</h2>
      <button
        class="primary"
        @click="
          () => {
            photoActions.close()
            photoFile.click()
          }
        "
      >
        {{ $t('Change photo') }}
      </button>
      <button
        class="text-button danger"
        @click="
          () => {
            form.avatarId = null
            photoActions.close()
          }
        "
      >
        {{ $t('Remove photo') }}
      </button>
      <button class="text-button" @click="photoActions.close()">{{ $t('Cancel') }}</button>
    </dialog>
    <dialog ref="confirmation">
      <h2>{{ $t('Confirm birthday') }}</h2>
      <p>{{ form.birthday }}</p>
      <p>{{ $t(setup ? 'Private. Contact support to correct it.' : 'Private. 18+ only.') }}</p>
      <button
        class="primary"
        @click="
          () => {
            confirmation.close()
            save(confirmedFinish, true)
          }
        "
      >
        {{ $t('Confirm') }}</button
      ><button class="text-button" @click="confirmation.close()">{{ $t('Cancel') }}</button>
    </dialog>
  </main>
</template>
