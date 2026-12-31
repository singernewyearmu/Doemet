<script setup>
import { computed, inject, ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import PageHeader from '../components/PageHeader.vue'
import LoadState from '../components/LoadState.vue'
import SafetyMenu from '../components/SafetyMenu.vue'
import MediaImage from '../components/MediaImage.vue'
import IntroductionDelivery from '../components/IntroductionDelivery.vue'
import { api, user } from '../services/api.js'
import { useTask } from '../services/task.js'
import { caption, lengthOf } from '../services/content.js'
const router = useRouter(),
  route = useRoute()
const id = route.params.id,
  own = id === user.value.id
const fromConnections = router.options.history.state?.back === '/account/friends'
const person = ref(),
  pending = ref(),
  intro = ref(''),
  editing = ref(false),
  introInput = ref()
const portrait = ref()
const delivery = ref(null)
const coolingDown = ref(false)
let cooldownTimer
onBeforeUnmount(() => clearTimeout(cooldownTimer))
function setCooldown(remainingMs) {
  clearTimeout(cooldownTimer)
  coolingDown.value = remainingMs > 0
  if (coolingDown.value) {
    cooldownTimer = setTimeout(() => { coolingDown.value = false }, remainingMs)
  }
}
const fields = {
  age: 'Age',
  gender: 'Gender',
  languages: 'Languages',
  school: 'School',
  study: 'Field of study',
  occupation: 'Occupation'
}
const introLength = computed(() => lengthOf(intro.value))
const visibleFields = computed(() => Object.entries(fields).filter(([key]) => person.value?.[key]))
const connected = computed(() => ['friends', 'connected'].includes(person.value?.relationship))
const updates = inject('pageUpdates')
if (own) {
  watch(user, profile => {
    if (!person.value || profile?.id !== id) return
    // 公开资料只展示用户允许的字段，生日和私有设置不进入资料卡。
    const attrs = profile.attributes
    const card = person.value
    card.displayName = profile.displayName
    card.avatarId = profile.avatarId
    card.bio = profile.bio
    for (const key of ['interestIds', 'study', 'occupation', 'languages', 'belief', 'askMe']) {
      card[key] = attrs[key]
    }
    card.school = attrs.showSchool ? attrs.school : undefined
    card.gender = profile.gender === 'hidden' ? undefined : profile.gender
    if (profile.gender === 'custom') card.gender = attrs.genderText
    card.age = undefined
    if (attrs.showAge && profile.birthday) {
      const today = new Date().toISOString().slice(0, 10)
      card.age = Number(today.slice(0, 4)) - Number(profile.birthday.slice(0, 4))
      if (today.slice(5) < profile.birthday.slice(5)) card.age--
    }
  })
}
const { run, busy, problem } = useTask()
let requestId = crypto.randomUUID()
function changeIntro() {
  requestId = crypto.randomUUID()
}
function notifyContact() {
  updates.contact.value = { person: person.value || { id }, connected: connected.value, request: pending.value }
}
function clearContact() {
  person.value = null
  pending.value = null
  notifyContact()
}
async function load(signal, changed = fromConnections) {
  let data
  try {
    data = await api('users/' + id, { signal })
  } catch (error) {
    if (!signal.aborted && [403, 404].includes(error.status)) clearContact()
    throw error
  }
  if (signal.aborted) return
  let request
  // 优先使用这两个人的申请，避免列表分页截掉介绍。兼容旧服务只返回编号的情况。
  const isPal = ['friends', 'connected'].includes(data.relationship)
  if (own || isPal || data.profileOnly) {
    data.request = null
  } else if (data.request?.status === 'pending') {
    request = data.request
  } else if (data.expiredRequest) {
    request = data.expiredRequest
  } else if (data.request || changed) {
    const requests = await api('users/me/requests', { signal })
    if (signal.aborted) return
    const me = user.value.id
    const latest = requests.find(item =>
      (item.senderId === id && item.recipientId === me) || (item.senderId === me && item.recipientId === id)
    )
    if (latest?.status === 'pending') {
      request = latest
      data.request = { id: latest.id, incoming: latest.senderId === id }
    } else if (latest) {
      data.request = null
      if (latest.status === 'expired' && latest.senderId === me) request = latest
    }
  }
  setCooldown(data.requestRetryMs)
  pending.value = request
  person.value = data
  if (!own) notifyContact()
  if (data.request || data.profileOnly || data.requestClosed || coolingDown.value || connected.value) editing.value = false
}
onMounted(() => run(load))
async function introduce() {
  problem.value = ''
  editing.value = true
  await nextTick()
  introInput.value?.focus()
}
function sendIntroduction() {
  const message = intro.value.trim()
  if (!message || introLength.value > 240 || busy.value || delivery.value) return
  introInput.value.blur()
  run(async (signal) => {
    let sent
    try {
      sent = await api('users/' + id + '/requests', { body: { requestId, message }, signal })
    } catch (error) {
      if (signal.aborted) return
      if (error.status === 404) clearContact()
      // 双方同时申请或对方已接受时只更新关系，不播放投送。
      if (!['INCOMING_REQUEST_EXISTS', 'ALREADY_CONNECTED', 'REQUEST_COOLDOWN'].includes(error.code)) throw error
      return load(signal, true)
    }
    if (signal.aborted) return
    // 新创建的申请包含收件人。遇到已有申请或重复回执时，以服务器保存的内容为准。
    if (sent.status !== 'pending' || sent.recipientId !== id || sent.senderId !== user.value?.id) {
      return load(signal, true)
    }
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      delivery.value = {
        message,
        name: person.value.displayName,
        photo: portrait.value.querySelector('img')?.currentSrc,
        source: introInput.value.getBoundingClientRect()
      }
    }
    pending.value = { ...sent, message }
    person.value.request = { id: sent.id, incoming: false }
    notifyContact()
    editing.value = false
    intro.value = ''
  })
}
function act(action) {
  if (busy.value || !person.value?.request) return
  run(async (signal) => {
    try {
      await api('users/me/requests/' + person.value.request.id + '/' + action, { body: {}, signal })
    } catch (error) {
      if (signal.aborted) return
      if (error.status !== 404 && !['ALREADY_HANDLED', 'CONTACT_DENIED'].includes(error.code)) throw error
      // 另一端已处理或权限失效，先撤掉旧操作，重试只读取当前状态。
      clearContact()
      return load(signal, true)
    }
    if (signal.aborted) return
    editing.value = false
    pending.value = null
    person.value.request = null
    if (action === 'accept') person.value.relationship = 'friends'
    if (action === 'cancel') setCooldown(24 * 60 * 60 * 1000)
    notifyContact()
    if (fromConnections && action === 'reject') router.back()
  })
}
</script>
<template>
  <main class="page stack person" :inert="!!delivery">
    <PageHeader title="Profile" back="/discover">
      <SafetyMenu
        v-if="!own"
        kind="user"
        :peer="id"
        :name="person?.displayName"
        @blocked="router.replace('/discover')"
      >
        <img src="/assets/profile-menu.svg" alt="" />
      </SafetyMenu>
    </PageHeader>
    <LoadState v-if="!person" :busy="busy" :problem="problem" @retry="run(load)" />
    <template v-else>
      <div class="person-summary">
        <div ref="portrait" class="portrait">
          <MediaImage v-if="person.avatarId" :id="person.avatarId" :alt="person.displayName" />
          <span v-else>{{ person.displayName.slice(0, 1) }}</span>
        </div>
        <h2 dir="auto">{{ person.displayName }}</h2>
        <p v-if="person.bio" dir="auto">{{ person.bio }}</p>
        <div v-if="person.interestIds?.length" class="chips" role="list" :aria-label="$t('Interests')">
          <span
            v-for="key in person.interestIds"
            :key="key"
            role="listitem"
            class="pill"
            :aria-description="!own && user?.attributes?.interestIds?.includes(key) ? $t('In common') : undefined"
          >
            {{ $t(caption(key)) }}
          </span>
        </div>
      </div>
      <RouterLink v-if="own" to="/account/edit" class="primary">{{ $t('Edit profile') }}</RouterLink>
      <template v-else-if="connected">
        <RouterLink :to="{ path: '/write', query: { to: id } }" class="primary">
          {{ $t('Write a letter') }}
        </RouterLink>
      </template>
      <div v-else-if="person.request?.incoming" class="stack request-incoming">
        <div v-if="pending?.message" class="panel introduction">
          <small>{{ $t('Their introduction') }}</small>
          <p dir="auto">{{ pending.message }}</p>
        </div>
        <div class="row">
          <button class="primary" :disabled="busy" @click="act('accept')">{{ $t('Accept') }}</button>
          <button class="secondary" :disabled="busy" @click="act('reject')">{{ $t('Decline') }}</button>
        </div>
      </div>
      <div v-else-if="person.request" class="stack request-pending">
        <p class="pending-note" role="status">
          {{ $t('Waiting for {name} to accept.').replace('{name}', person.displayName) }}
        </p>
        <div v-if="pending?.message" class="panel introduction">
          <small>{{ $t('Your introduction') }}</small>
          <p dir="auto">{{ pending.message }}</p>
        </div>
        <button class="secondary" :disabled="busy" @click="act('cancel')">{{ $t('Cancel request') }}</button>
      </div>
      <form v-else-if="editing" class="intro-editor" :aria-busy="busy" @submit.prevent="sendIntroduction">
        <label for="intro">{{ $t('Introduce yourself') }}</label>
        <textarea
          id="intro"
          ref="introInput"
          v-model="intro"
          :dir="intro ? 'auto' : null"
          :placeholder="$t('Hi! I’m … I also enjoy …')"
          rows="3"
          :aria-invalid="introLength > 240"
          @input="changeIntro"
          :disabled="busy"
        ></textarea>
        <p v-if="introLength > 240" class="error" role="alert"><bdi>{{ introLength }} / 240</bdi></p>
        <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
        <div class="row">
          <button class="primary" :disabled="busy || !intro.trim() || introLength > 240">
            {{ $t('Send request') }}
          </button>
          <button
            type="button"
            class="secondary"
            :disabled="busy"
            @click="
              () => {
                editing = false
                problem = ''
              }
            "
          >
            {{ $t('Cancel') }}
          </button>
        </div>
      </form>
      <p v-else-if="coolingDown" class="pending-note" role="status">
        {{ $t('Please wait 24 hours before requesting again.') }}
      </p>
      <p v-else-if="person.requestClosed" class="pending-note" role="status">
        {{ $t('This request is closed.') }}
      </p>
      <template v-else-if="!person.profileOnly">
        <p v-if="pending?.status === 'expired'" class="pending-note" role="status">
          {{ $t('This request expired after 7 days.') }}
        </p>
        <button class="primary" :disabled="busy" @click="introduce">{{ $t('Connect') }}</button>
      </template>
      <LoadState v-if="problem && !editing" :problem="problem" @retry="run(load)" />
      <section v-if="visibleFields.length" class="person-facts">
        <h3>{{ $t('About me') }}</h3>
        <dl>
          <div v-for="[key, label] in visibleFields" :key="key">
            <dt>{{ $t(label) }}</dt>
            <dd dir="auto">{{ key === 'gender' ? $t(caption(person[key])) : person[key] }}</dd>
          </div>
        </dl>
      </section>
      <section v-if="person.belief || person.askMe" class="person-words">
        <h3>{{ $t('In my words') }}</h3>
        <div class="panel" v-if="person.belief">
          <small>{{ $t('Something I believe') }}</small>
          <p dir="auto">{{ person.belief }}</p>
        </div>
        <div class="panel" v-if="person.askMe">
          <small>{{ $t('Ask me about') }}</small>
          <p dir="auto">{{ person.askMe }}</p>
        </div>
      </section>
    </template>
  </main>
  <IntroductionDelivery v-if="delivery" v-bind="delivery" @finish="delivery = null" />
</template>

<style scoped>
.person .introduction {
  text-align: start;
}
.request-incoming .row {
  gap: 12px;
}
.request-incoming button {
  flex: 1;
  min-height: 52px;
}
.request-incoming .secondary {
  color: #f6edf7;
  background: #342b43;
  font-weight: 400;
}
</style>
