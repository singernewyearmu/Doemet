<script setup>
import { ref, computed, inject, onActivated, onDeactivated, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, user } from '../services/api.js'
import { useTask } from '../services/task.js'
import { caption, isPendingBottle } from '../services/content.js'
import { dateTime, journeyTime, t } from '../services/language.js'
import MediaImage from '../components/MediaImage.vue'
import Postcard from '../components/Postcard.vue'
import PublicBottle from '../components/PublicBottle.vue'
import PageHeader from '../components/PageHeader.vue'
import LoadState from '../components/LoadState.vue'
import SafetyMenu from '../components/SafetyMenu.vue'
const route = useRoute(),
  router = useRouter()
const bottle = ['mine', 'bottles'].includes(route.query.box)
const path = (bottle ? 'bottles/' : 'letters/') + route.params.id
let detailPath = path
let mailbox = '/inbox'
if (bottle) {
  mailbox = '/inbox?box=bottles'
  if (route.query.box === 'mine') detailPath += '?scope=mine'
} else if (route.query.box === 'travelling') {
  mailbox = '/inbox?box=travelling'
  detailPath += '?journey=1'
}
const item = ref(),
  confirm = ref(),
  action = ref(''),
  notice = ref(''),
  canReply = ref(false)
const { busy, problem, run } = useTask()
const updates = inject('pageUpdates')
const mine = computed(() => user.value?.id === (item.value?.userId || item.value?.senderId))
const peer = computed(() => item.value.userId || (mine.value ? item.value.recipientId : item.value.senderId))
const travelling = computed(() => item.value?.status === 'travelling')
const outgoing = computed(() => travelling.value && mine.value)
const remaining = computed(() => travelling.value ? journeyTime(item.value) : '')
const pendingBottle = computed(() => bottle && isPendingBottle(item.value))
const publishedBottle = computed(() => bottle && item.value?.status === 'published')
watch(updates.contact, change => {
  if (item.value && change?.person.id === peer.value) canReply.value = change.connected
})
const title = computed(() => {
  if (pendingBottle.value || (publishedBottle.value && mine.value)) return 'Your public bottle'
  if (publishedBottle.value) return 'On your shore'
  if (bottle) return 'Bottle'
  if (outgoing.value) return 'Your travelling letter'
  if (travelling.value) return 'A hello in flight'
  if (mine.value || !item.value?.peerName) return 'Postcard'
  return t('A postcard from {name}').replace('{name}', item.value.peerName)
})
const actions = {
  cancel: 'Cancel delivery and refund the fee?',
  recall: 'Recall this letter? Delivered fees are not refunded.',
  delete: 'Delete this public bottle?',
  pending: 'Cancel this bottle?'
}
function load() {
  if (confirm.value?.open) return
  run(async (signal) => {
    try {
      const data = await api(detailPath, { signal })
      if (data.status === 'arrived' && data.recipientId === user.value.id && !data.readAt) {
        await api(path + '/read', { body: {}, signal })
        data.readAt = new Date().toISOString()
      }
      if (signal.aborted) return
      item.value = data
      updates.letter.value = { ...data }
      if (!bottle && data.status === 'arrived' && !mine.value) {
        const pals = await api('users/me/friends', { signal })
        canReply.value = pals.some((p) => p.id === peer.value)
      }
    } catch (error) {
      if (!signal.aborted && [403, 404].includes(error.status)) {
        updates.letter.value = { id: route.params.id, removed: true }
        item.value = null
      }
      throw error
    }
  })
}
let timer
onActivated(() => {
  if (!item.value && !problem.value) load()
  timer = setInterval(load, 12000)
})
onDeactivated(() => clearInterval(timer))
onBeforeUnmount(() => clearInterval(timer))
function save() {
  run(async (signal) => {
    const result = await api(path + '/save', { method: item.value.saved ? 'DELETE' : 'PUT', signal })
    item.value.saved = result.saved
    updates.letter.value = { ...item.value }
  })
}
function ask(key) {
  action.value = key
  confirm.value.showModal()
}
function returnToMailbox(box) {
  confirm.value.close()
  const previous = router.options.history.state?.back
  if (previous && ['inbox', 'saved', 'write'].includes(router.resolve(previous).name)) return router.back()
  return router.replace({ name: 'inbox', query: { box } })
}
async function submit() {
  let statusChanged = false
  await run(async (signal) => {
    if (bottle) {
      // 只取消用户确认时的待审状态。审核刚通过时不能把取消变成删除。
      const status = action.value === 'pending' ? 'pending' : 'published'
      try {
        await api(path + '?status=' + status, { method: 'DELETE', signal })
      } catch (error) {
        if (signal.aborted) return
        if (error.code !== 'ALREADY_HANDLED') throw error
        confirm.value.close()
        statusChanged = true
        return
      }
      if (signal.aborted) return
      updates.letter.value = { id: item.value.id, removed: true }
      return returnToMailbox('bottles')
    }
    const result = await api(path + '/' + action.value, { body: {}, signal })
    if (signal.aborted) return
    if (result.balance != null) updates.balance.value = Number(result.balance)
    item.value.status = result.status
    item.value.canCancel = false
    item.value.canRecall = false
    updates.letter.value = { ...item.value, body: '', mediaId: null }
    if (result.refund) notice.value = String(result.refund)
    confirm.value.close()
  })
  if (statusChanged) load()
}
</script>
<template>
  <main class="page stack letter-detail" :class="{ 'pending-bottle': pendingBottle, 'published-bottle': publishedBottle }">
    <PageHeader :title="title" :back="mailbox">
      <SafetyMenu
        v-if="item && !mine"
        :peer="peer"
        :name="item.peerName || item.displayName"
        :kind="bottle ? 'bottle' : 'letter'"
        :target="item.id"
        @blocked="router.replace(mailbox)"
      >
        <img v-if="publishedBottle" src="/assets/profile-menu.svg" alt="" />
      </SafetyMenu>
    </PageHeader>
    <LoadState :busy="busy && !item" :problem="problem" @retry="load" />
    <template v-if="item">
      <section v-if="travelling && !mine" class="journey">
        <span>{{ $t('In flight') }}</span>
        <img src="/art/04-illustrations/letter-in-flight.png" alt="" />
        <div class="row journey-people" :class="{ incoming: !mine }">
          <div>
            <div class="face-icon">
              <MediaImage size="thumb" v-if="user.avatarId" :id="user.avatarId" /><template v-else>{{
                user.displayName?.[0]
              }}</template>
            </div>
            {{ $t('You') }}
          </div>
          <img class="line-icon" src="/art/08-ui-icons/arrow-right.svg" alt="" />
          <RouterLink :to="'/person/' + peer"
            ><div class="face-icon">
              <MediaImage size="thumb" v-if="item.avatarId" :id="item.avatarId" /><template v-else>{{
                item.peerName?.[0]
              }}</template>
            </div>
            <bdi>{{ item.peerName }}</bdi></RouterLink
          >
        </div>
        <h2 v-if="remaining">{{ $t('About {time}').replace('{time}', remaining) }}</h2>
        <p v-if="item.carrier === 'whisper'">{{ $t('Unfolds over six hours. The photo opens last.') }}</p>
        <p v-else>{{ $t('Tracking unavailable') }}</p>
      </section>
      <PublicBottle v-if="publishedBottle" :item="item" />
      <Postcard
        v-else-if="!travelling || item.body || item.mediaId"
        :item="item"
        :letter-first="pendingBottle && !!item.body"
        :hidden-card="['recalled', 'cancelled'].includes(item.status)"
      >
        <div v-if="outgoing" class="row author">
          <img :src="'./art/02-messengers/messenger-' + item.carrier + '.webp'" width="44" height="44" alt="" />
          <div class="grow">
            <b>{{ $t('To {name}').replace('{name}', item.peerName) }}</b>
            <p>{{ $t('Pending') }}</p>
          </div>
        </div>
        <div v-else-if="pendingBottle" class="row author">
          <img src="/art/02-messengers/messenger-bottle.webp" width="44" height="44" alt="" />
          <div class="grow">
            <b>{{ $t('Public topic') }}</b>
            <p>{{ $t(item.isDelayed ? 'Delayed' : 'Pending') }}</p>
          </div>
        </div>
        <RouterLink v-else class="row author" :to="'/person/' + peer">
          <div class="face-icon">
            <MediaImage size="thumb" v-if="item.avatarId" :id="item.avatarId" /><img
              v-else
              :src="'./art/02-messengers/messenger-' + (item.carrier || 'bottle') + '.webp'"
              alt=""
            />
          </div>
          <div class="grow">
            <b>{{ item.peerName || item.displayName }}</b>
            <p>
              {{ $t(item.topic || caption(item.carrier)) }} ·
              {{ $t(item.isDelayed ? 'Delayed' : caption(item.status)) }}
            </p>
          </div></RouterLink
        >
      </Postcard>
      <p v-if="outgoing" class="delivery-time">
        {{ $t(caption(item.carrier)) }} · {{ dateTime(item.arrivalAt, item.zone) }} · <bdi>{{ item.zone }}</bdi>
      </p>
      <button v-if="item.canCancel" :disabled="busy" class="secondary" @click="ask('cancel')">
        {{ $t('Cancel journey') }}
      </button>
      <div class="row" v-if="item.status === 'arrived'">
        <button class="secondary" @click="save" :disabled="busy">
          <img class="line-icon" src="/art/08-ui-icons/bookmark.svg" alt="" />
          {{ $t(item.saved ? 'Saved' : 'Save') }}
        </button>
        <RouterLink v-if="canReply" class="primary" :to="{ path: '/write', query: { to: peer } }"
          ><img class="line-icon" src="/art/08-ui-icons/reply.svg" alt="" />{{ $t('Reply') }}</RouterLink
        >
        <RouterLink v-else-if="!mine" class="primary" :to="'/person/' + peer">{{ $t('Profile') }}</RouterLink>
      </div>
      <p v-if="notice">{{ $t('Refunded 💎') }} {{ notice }}</p>
      <button v-if="item.canRecall" class="secondary" @click="ask('recall')">{{ $t('Recall') }}</button>
      <p v-if="pendingBottle && !item.isDelayed" class="review-window">{{ $t('Within 24 hours after review') }}</p>
      <button
        v-if="bottle && mine && ['pending', 'published'].includes(item.status)"
        class="secondary"
        :disabled="busy"
        @click="ask(pendingBottle ? 'pending' : 'delete')"
      >
        {{ $t(pendingBottle ? 'Cancel journey' : 'Delete public bottle') }}
      </button>
      <a class="text-button" v-if="item.isDelayed" href="mailto:doemet@gmail.com">{{
        $t('Contact support')
      }}</a>
    </template>
    <dialog ref="confirm">
      <p>{{ $t(actions[action]) }}</p>
      <p v-if="problem" class="error">{{ $t(problem) }}</p>
      <button class="primary" :disabled="busy" @click="submit">{{ $t('Confirm') }}</button
      ><button class="text-button" @click="confirm.close()">{{ $t('Back') }}</button>
    </dialog>
  </main>
</template>

<style scoped>
.published-bottle .page-header :deep(h1) {
  font-size: 18px;
  letter-spacing: -0.92px;
}
.pending-bottle .card-view {
  display: flex;
  flex-direction: column;
  flex: 1 0 320px;
}
.pending-bottle :deep(.postcard) {
  flex: 1 0 0;
  aspect-ratio: auto;
  margin-block-end: 0;
}
.pending-bottle .author img {
  object-fit: contain;
}
.pending-bottle .author p,
.delivery-time,
.review-window {
  font-size: 14px;
  color: var(--muted);
}
</style>
