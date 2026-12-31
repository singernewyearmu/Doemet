<script setup>
import { ref, computed, inject, onMounted, onActivated, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { user, api } from '../services/api.js'
import { carriers, papers, paperBackground, caption, zones, upload, lengthOf } from '../services/content.js'
import { dateTime, lang } from '../services/language.js'
import { blank, loadDrafts, queueDraft, syncDrafts } from '../services/drafts.js'
import { useTask } from '../services/task.js'
import PageHeader from '../components/PageHeader.vue'
import Postcard from '../components/Postcard.vue'
import PaperCarousel from '../components/PaperCarousel.vue'
import MediaImage from '../components/MediaImage.vue'
import LoadState from '../components/LoadState.vue'
const route = useRoute(),
  router = useRouter()
const { busy, problem, run, cancel } = useTask()
const updates = inject('pageUpdates')
const balance = updates.balance
const friends = ref([]),
  cities = ref([]),
  owned = ref(false),
  ready = ref(false)
const limits = ref({})
const prices = ref({})
const topics = ref([])
const paperPrice = ref(0)
const savedDrafts = ref([])
const draft = ref(blank())
const composing = ref(false)
const syncError = ref(false)
let saveTimer
const isPublic = computed(() => draft.value.carrier === 'bottle')
const pal = computed(() => friends.value.find((p) => p.id === draft.value.recipientId))
const count = computed(() => lengthOf(draft.value.body))
const deliveryPrice = computed(() => prices.value[draft.value.carrier])
const classic = computed(() => draft.value.paper === 'classic')
const draftLocked = computed(() => !classic.value && !owned.value)
const reviewTitle = computed(() => {
  if (isPublic.value) return 'Review public bottle'
  return deliveryPrice.value ? 'Review' : 'Review letter'
})
const city = ref(user.value.attributes.cityId || ''),
  zone = ref(user.value.attributes.timeZone || '')
const quote = ref(null),
  review = ref(),
  picker = ref(),
  guide = ref(),
  info = ref(),
  unlock = ref()
const paper = ref('classic')
const pickerOpen = ref(false)
const autoplay = ref(false)
const locked = computed(() => !owned.value && paper.value !== 'classic')
const confirmPublic = ref(false),
  emoji = ref(false),
  storageError = ref(false)
const submitted = ref(false),
  uncertain = ref(false),
  attachment = ref()
let previousPeer = route.query.to || ''
let returnPanel = ''
watch(updates.contact, change => {
  if (!change) return
  const index = friends.value.findIndex(friend => friend.id === change.person.id)
  if (!change.connected && index >= 0) friends.value.splice(index, 1)
  if (change.connected && index < 0) friends.value.push(change.person)
})

const shortage = ref()
const amountDue = ref(0)
const needed = computed(() => Math.max(0, amountDue.value - (balance.value ?? 0)))
function showShortage(price) {
  amountDue.value = price
  shortage.value.showModal()
}
// 补单可能在弹窗打开时到账。只恢复确认，不替用户解锁或发送。
watch(needed, value => {
  if (value || !shortage.value?.open) return
  shortage.value.close()
  if (picker.value?.open && locked.value) unlock.value.showModal()
})
function updatePapers(rights) {
  owned.value = rights.owned
  prices.value = rights.prices
  paperPrice.value = rights.price
}
// 购买前核对跨设备权益。读取期间若有充值到账，保留最新到账余额。
async function refreshWallet(signal, includePapers = false) {
  const purchase = updates.purchase.value
  const [wallet, rights] = await Promise.all([
    api('wallet', { signal }).catch(error => {
      if (error.code === 'FEATURE_DISABLED') error.code = 'WALLET_DISABLED'
      throw error
    }),
    includePapers ? api('letters/papers', { signal }) : null
  ])
  if (signal.aborted) return
  if (wallet.balance == null || !Number.isFinite(Number(wallet.balance))) throw new Error('Invalid balance')
  if (purchase === updates.purchase.value) balance.value = Number(wallet.balance)
  if (rights) updatePapers(rights)
}
// 编辑会更新投递请求号，钱包返回位置使用稳定的草稿编号。
async function openWallet() {
  if (busy.value || storageError.value || !shortage.value.open) return
  const query = { draft: draft.value.id, carrier: draft.value.carrier, to: draft.value.recipientId }
  if (isPublic.value) query.topic = draft.value.topic
  if (picker.value.open) query.previewPaper = paper.value
  else query.resume = 'review'
  returnPanel = picker.value.open ? 'paper' : 'review'
  shortage.value.close()
  picker.value.close()
  review.value.close()
  await router.replace({ name: 'write', query })
  if (route.name === 'write') await router.push('/account/wallet')
}
const hints = {
  pigeon: 'Two hours plus one hour per 500 km, up to 12 hours.',
  bat: 'Two hours of night flight, 6 PM to 6 AM in your time zone.',
  letter: 'Tomorrow at 9 AM in your pen pal’s time zone.',
  whisper: 'Unfolds over six hours. The photo opens last.',
  bottle: 'Public under your name. Reviewed before publication.'
}
async function load() {
  await run(async (signal) => {
    const [people, places, rights, items] = await Promise.all([
      api('users/me/friends', { signal }),
      api('letters/cities', { signal }),
      api('letters/papers', { signal }),
      loadDrafts(signal)
    ])
    if (signal.aborted) return
    savedDrafts.value = items
    friends.value = people
    limits.value = rights.limits
    topics.value = rights.topics
    updatePapers(rights)
    cities.value = places
    const saved = savedDrafts.value.find(d => d.id === route.query.draft || d.requestId === route.query.draft)
    // 跨设备发送或删除后，旧入口不能改为打开另一位笔友的草稿。
    if (route.query.draft && !saved && !route.query.previewPaper) {
      problem.value = 'This item is no longer available.'
      return
    }
    previousPeer = saved?.recipientId || route.query.to || people[0]?.id || ''
    if (saved) draft.value = saved
    else if (route.query.carrier === 'bottle') {
      const topic = topics.value.includes(route.query.topic) ? route.query.topic : topics.value[0]
      choose('', topic)
    } else {
      choose(previousPeer)
      if (
        route.query.previewPaper &&
        !draft.value.body &&
        !draft.value.mediaId &&
        Object.hasOwn(carriers, route.query.carrier)
      ) {
        draft.value.carrier = route.query.carrier
      }
    }
    uncertain.value = !!draft.value.pending
    ready.value = true
    if (uncertain.value) return
    if (Object.hasOwn(papers, route.query.previewPaper)) {
      await openPicker(route.query.previewPaper, false)
      if (locked.value) {
        await refreshWallet(signal)
        if (!signal.aborted && picker.value?.open && balance.value >= paperPrice.value) unlock.value.showModal()
      }
    }
  })
  // 余额可能发生变化，返回确认页前重新询价，仍需手动发送。
  if (
    route.name === 'write' &&
    route.query.resume === 'review' &&
    ready.value &&
    pal.value &&
    [draft.value.id, draft.value.requestId].includes(route.query.draft) &&
    !uncertain.value &&
    !busy.value
  )
    preview()
}
onMounted(load)
onActivated(async () => {
  const panel = returnPanel
  returnPanel = ''
  if (panel === 'review') preview()
  if (panel === 'paper') {
    await openPicker(paper.value, false)
    if (picker.value?.open && locked.value && balance.value >= paperPrice.value) unlock.value.showModal()
  }
})
function choose(id, topic) {
  if (uncertain.value || storageError.value) return
  const next = savedDrafts.value.find((d) =>
    topic ? d.carrier === 'bottle' && d.topic === topic : d.carrier !== 'bottle' && d.recipientId === id
  )
  draft.value = next || blank(topic ? 'bottle' : 'letter', id, topic)
  if (id) previousPeer = id
  uncertain.value = !!draft.value.pending
  attachment.value = null
  problem.value = ''
}
function changeCarrier(key) {
  if (key === draft.value.carrier) return
  if (key === 'bottle') return choose('', topics.value[0])
  if (isPublic.value) {
    choose(previousPeer)
    if (uncertain.value) return
  }
  draft.value.carrier = key
}
watch(
  () => [draft.value, draft.value.body, draft.value.paper, draft.value.carrier, draft.value.mediaId],
  (v, old) => {
    if (v[0] !== old[0] || !ready.value || submitted.value || uncertain.value) return
    const item = draft.value
    item.requestId = crypto.randomUUID()
    if (!savedDrafts.value.includes(item)) savedDrafts.value.unshift(item)
    updates.drafts.value = savedDrafts.value.filter(entry => entry.body?.trim() || entry.mediaId)
    storageError.value = !queueDraft(item)
    clearTimeout(saveTimer)
    saveTimer = setTimeout(sync, 650)
  },
  { flush: 'sync' }
)
async function sync() {
  clearTimeout(saveTimer)
  try {
    await syncDrafts()
    syncError.value = false
    storageError.value = false
  } catch {
    syncError.value = true
  }
}
onBeforeUnmount(() => {
  if (saveTimer) sync()
})
function pick(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  attachment.value = file
  retryPhoto()
}
function retryPhoto() {
  run(async (signal) => {
    const item = draft.value
    const uploaded = await upload(attachment.value, signal)
    if (signal.aborted || draft.value !== item) return
    item.mediaId = uploaded
    attachment.value = null
    await nextTick()
    if (!signal.aborted) guide.value?.showModal()
  })
}
async function openPicker(key, play) {
  if (picker.value?.open) return
  problem.value = ''
  paper.value = key
  autoplay.value = play
  pickerOpen.value = true
  await nextTick()
  if (!picker.value?.isConnected) return
  picker.value.showModal()
  picker.value.scrollTop = 0
}
async function closePicker(event) {
  // 等系统弹窗退场后再释放卡片，避免滑出时被清空。
  const dialog = event.currentTarget
  await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished))
  if (!dialog.open) pickerOpen.value = false
}
function usePaper() {
  draft.value.paper = paper.value
  problem.value = ''
  picker.value.close()
}
function applyPaper() {
  if (busy.value) return
  if (!locked.value) return usePaper()
  const selected = paper.value
  run(async signal => {
    await refreshWallet(signal, true)
    if (signal.aborted || !picker.value?.open || selected !== paper.value) return
    if (!locked.value) return usePaper()
    if (balance.value < paperPrice.value) return showShortage(paperPrice.value)
    unlock.value.showModal()
  })
}
function buy() {
  if (busy.value || !unlock.value.open || !locked.value) return
  run(async (signal) => {
    const purchase = updates.purchase.value
    try {
      const rights = await api('letters/papers/unlock', { body: { expectedPrice: paperPrice.value }, signal })
      if (signal.aborted) return
      if (rights.owned !== true) throw new Error('Paper unlock not confirmed')
      owned.value = true
      if (purchase === updates.purchase.value) balance.value = Number(rights.balance)
    } catch (error) {
      if (!['PRICE_CHANGED', 'INSUFFICIENT_BALANCE'].includes(error.code)) throw error
      await refreshWallet(signal, true)
      if (signal.aborted) return
      if (!owned.value && balance.value < paperPrice.value) {
        unlock.value.close()
        return showShortage(paperPrice.value)
      }
      if (!owned.value) throw error
    }
    if (signal.aborted) return
    unlock.value.close()
    usePaper()
    if (purchase !== updates.purchase.value) await refreshWallet(signal)
  })
}
function preview() {
  if (busy.value || composing.value || uncertain.value) return
  if (draftLocked.value) return openPicker(draft.value.paper, false)
  run(async (signal) => {
    const item = draft.value
    quote.value = null
    // 只预览正在编辑的内容，确认提交时再由服务器检查待审状态。
    if (!isPublic.value) {
      const attrs = user.value.attributes
      if (item.carrier === 'pigeon' && city.value && city.value !== attrs.cityId)
        user.value = await api('users/me', { method: 'PATCH', body: { cityId: city.value }, signal })
      if (item.carrier === 'bat' && zone.value && zone.value !== attrs.timeZone)
        user.value = await api('users/me', { method: 'PATCH', body: { timeZone: zone.value }, signal })
      const offer = await api('letters/quote', {
        body: { recipientId: item.recipientId, carrier: item.carrier },
        signal
      })
      if (signal.aborted) return
      if (offer.carrier !== item.carrier || !Number.isSafeInteger(offer.expectedPrice) || offer.expectedPrice < 0)
        throw { code: 'QUOTE_CHANGED' }
      // 预览与提交使用同一份服务端报价，不能用旧价显示、新价扣款。
      quote.value = offer
      if (offer.expectedPrice !== deliveryPrice.value) {
        prices.value[item.carrier] = offer.expectedPrice
        problem.value = 'Price changed. Please review again.'
      }
    }
    if (signal.aborted) return
    if (quote.value?.expectedPrice) await refreshWallet(signal)
    if (signal.aborted) return
    confirmPublic.value = false
    review.value.showModal()
    review.value.scrollTop = 0
  })
}
function done(result) {
  submitted.value = true
  updates.drafts.value = savedDrafts.value.filter(entry => entry.id !== draft.value.id)
  review.value.close()
  if (!isPublic.value) return router.replace('/inbox?box=travelling')
  if (['cancelled', 'deleted'].includes(result.status)) return router.replace('/inbox?box=bottles')
  // 以服务端回执为准。即使详情还没加载就返回，信箱也能看到自己的待审瓶。
  if (result.status === 'pending') {
    updates.letter.value = {
      id: result.id,
      status: result.status,
      userId: user.value.id,
      topic: draft.value.topic
    }
  }
  return router.replace({ name: 'letter', params: { id: result.id }, query: { box: 'mine' } })
}
function markPending(value) {
  uncertain.value = value
  draft.value.pending = value
  storageError.value = !queueDraft(draft.value)
}
function check() {
  run(async (signal) => {
    const result = await api('submissions/' + encodeURIComponent(draft.value.requestId), { signal })
    if (signal.aborted) return
    if (result.id) return done(result)
    markPending(false)
    await sync()
    review.value.close()
  })
}
function send() {
  if (uncertain.value || busy.value || !review.value.open || draftLocked.value) return
  if (isPublic.value && !confirmPublic.value) return
  if (!isPublic.value && !quote.value) return
  if (quote.value && balance.value < quote.value.expectedPrice) return showShortage(quote.value.expectedPrice)
  run(async (signal) => {
    const { carrier, mediaId, paper, body: text, requestId, topic, recipientId } = draft.value
    const body = { carrier, mediaId, paper, body: text, requestId }
    if (isPublic.value) {
      body.topic = topic
      body.confirmPublic = confirmPublic.value
    } else
      Object.assign(body, {
        recipientId,
        expectedZone: quote.value.zone,
        expectedPrice: quote.value.expectedPrice,
        expectedArrivalAt: quote.value.arrivalAt
      })
    clearTimeout(saveTimer)
    markPending(true)
    try {
      await syncDrafts()
    } catch (error) {
      // 尚未发起投递，用户可以继续编辑或重试。
      markPending(false)
      syncError.value = true
      throw error
    }
    if (signal.aborted) {
      markPending(false)
      await sync()
      return
    }
    try {
      const purchase = updates.purchase.value
      const result = await api(isPublic.value ? 'bottles' : 'letters', { body, signal })
      if (signal.aborted) return
      if (result.balance != null && updates.purchase.value === purchase) balance.value = Number(result.balance)
      return done(result)
    } catch (error) {
      if (error.status && error.status < 500) {
        markPending(false)
        await sync()
        if (signal.aborted) return
        if (error.code === 'INSUFFICIENT_BALANCE') {
          await refreshWallet(signal)
          if (signal.aborted) return
          if (balance.value < quote.value.expectedPrice) return showShortage(quote.value.expectedPrice)
        }
        if (error.code === 'PAPER_LOCKED') {
          owned.value = false
          review.value.close()
          return openPicker(draft.value.paper, false)
        }
        if (['QUOTE_CHANGED', 'PRICE_CHANGED'].includes(error.code)) review.value.close()
      }
      throw error
    }
  })
}
</script>
<template>
  <main class="page stack compose">
    <PageHeader :title="isPublic ? 'Public bottle' : 'Say hello'" back="/inbox" />
    <LoadState v-if="!ready" :busy="busy" :problem="problem" @retry="load" />
    <template v-else>
      <fieldset class="stack" :disabled="busy || uncertain">
        <label v-if="isPublic"
          >{{ $t('Topic')
          }}<select :value="draft.topic" :disabled="storageError" @change="choose('', $event.target.value)">
            <option v-for="topic in topics" :key="topic" :value="topic">{{ $t(topic) }}</option>
          </select></label
        >
        <label v-else
          >{{ $t('Your pen pal')
          }}<select :value="draft.recipientId" :disabled="storageError" @change="choose($event.target.value)">
            <option v-if="!pal" :value="draft.recipientId" disabled>{{ $t('Choose a pen pal') }}</option>
            <option v-for="p in friends" :key="p.id" :value="p.id">
              {{ p.displayName }} · {{ $t('pen pal') }}
            </option>
          </select></label
        >
        <RouterLink v-if="!pal && !isPublic" to="/account/friends">{{ $t('Connections') }}</RouterLink>
        <div class="row">
          <span>{{ $t('Messenger') }}</span
          ><button class="icon" :aria-label="$t('Messenger guide')" @click="info.showModal()">
            <img src="/assets/info.svg" alt="" />
          </button>
        </div>
        <div class="carriers">
          <button
            v-for="(name, key) in carriers"
            :key="key"
            :aria-pressed="draft.carrier === key"
            :disabled="storageError"
            @click="changeCarrier(key)"
          >
            <img :src="'./art/02-messengers/messenger-' + key + '.webp'" alt="" />
            {{ $t(name) }}
            <small v-if="prices[key] > 0">
              <img src="/art/08-ui-icons/diamond.png" :alt="$t('Diamonds')" />
              {{ prices[key].toLocaleString(lang) }}
            </small>
            <small v-else>{{ $t('Free') }}</small>
          </button>
        </div>
        <label v-if="draft.carrier === 'pigeon'"
          >{{ $t('Your city')
          }}<select v-model="city">
            <option value="" disabled>{{ $t('Choose') }}</option>
            <option v-for="key in cities" :value="key" :key="key">{{ $t(caption(key)) }}</option>
          </select></label
        >
        <label v-if="draft.carrier === 'bat'"
          >{{ $t('Your time zone')
          }}<select v-model="zone">
            <option disabled value="">{{ $t('Choose') }}</option>
            <option v-for="key in zones" :key="key">{{ key }}</option>
          </select></label
        >
        <p v-if="isPublic" class="hint">{{ $t('Within 24 hours after review') }}</p>
        <button class="wallet paper-entry" @click="openPicker(draft.paper, true)">
          <span class="paper-envelope"><img src="/art/08-ui-icons/mail.svg" alt="" /></span>
          <span class="grow">
            <span class="paper-name">
              <b>{{ $t(classic ? 'Classic paper' : papers[draft.paper]) }}</b>
              <small v-if="classic">{{ $t('Free') }}</small>
              <small v-else>{{ $t(draftLocked ? 'Locked' : 'Owned') }}</small>
            </span>
            <small v-if="!owned" class="paper-offer">
              <img class="paper-lock" src="/art/08-ui-icons/lock.svg" :alt="$t('Locked')" />
              {{ $t('3 papers') }}
              <img class="gem" src="/art/08-ui-icons/diamond.png" :alt="$t('Diamonds')" />
              <b>{{ paperPrice.toLocaleString(lang) }}</b>
            </small>
            <small v-else-if="classic" class="paper-offer">{{ $t('3 papers') }} · {{ $t('Unlocked') }}</small>
            <small v-else class="paper-offer">{{ $t('Change paper') }}</small>
          </span>
          <img class="line-icon" src="/art/08-ui-icons/chevron-right.svg" alt="" />
        </button>
        <label class="attach"
          ><input type="file" data-purpose="postcard" accept="image/jpeg,image/png,image/webp" @change="pick" /><MediaImage
            v-if="draft.mediaId"
            :id="draft.mediaId"
          /><span v-else class="row"
            ><img src="/assets/photo-add.svg" alt="" />{{ $t('Add a photo') }}</span
          ></label
        >
        <div v-if="attachment || draft.mediaId" class="row">
          <button v-if="attachment" class="text-button" @click="retryPhoto">{{ $t('Retry photo') }}</button
          ><button v-if="draft.mediaId" class="text-button" @click="guide.showModal()">
            {{ $t('Tap to flip') }}</button
          ><button
            class="text-button"
            @click="
              () => {
                draft.mediaId = null
                attachment = null
              }
            "
          >
            {{ $t('Remove photo') }}
          </button>
        </div>
        <div>
          <div class="row">
            <label for="content">{{ $t(isPublic ? 'Your note' : 'Your letter') }}</label
            ><button
              class="icon glass"
              :aria-label="$t('Emoji')"
              @click="emoji = !emoji"
              :aria-expanded="emoji"
            >
              <img class="line-icon" src="/art/08-ui-icons/smile.svg" alt="" />
            </button>
          </div>
          <div v-if="emoji" class="chips">
            <button
              class="icon"
              v-for="e in ['☺️', '💜', '🌙', '✨', '👋', '🌷']"
              :key="e"
              @click="draft.body += e"
            >
              {{ e }}
            </button>
          </div>
          <div :class="{ 'paper-editor': !classic && owned }"
            :style="!classic && owned ? { backgroundImage: paperBackground(draft.paper) } : null">
            <textarea
              id="content" v-model="draft.body" rows="6" dir="auto" maxlength="32000"
              :placeholder="$t('Start with a hello…')"
              @compositionstart="composing = true"
              @compositionend="composing = false"
              @change="composing = false"
            ></textarea>
          </div>
        </div>
        <small :class="{ error: count > limits[draft.carrier] }"
          >{{ count }} / {{ limits[draft.carrier] }}</small
        >
      </fieldset>
      <LoadState v-if="syncError" problem="Couldn’t sync your draft." @retry="sync" />
      <p v-if="storageError" class="error">{{ $t('Your browser couldn’t save a local draft.') }}</p>
      <p v-if="problem" class="error">{{ $t(problem) }}</p>
      <button v-if="uncertain" class="primary" :disabled="busy" @click="check">
        {{ $t('Check submission') }}
      </button>
      <button
        v-else
        class="primary"
        :disabled="
          busy ||
          composing ||
          !!attachment ||
          (!draft.body.trim() && !draft.mediaId) ||
          count > limits[draft.carrier] ||
          (!isPublic && !pal) ||
          (draft.carrier === 'bat' && !zone) ||
          (draft.carrier === 'pigeon' && !city)
        "
        @click="preview"
      >
        <template v-if="draftLocked">{{ $t('Change paper') }}</template>
        <template v-else>
          <img class="line-icon" src="/art/08-ui-icons/send.svg" alt="" />{{ $t(reviewTitle) }}
          <template v-if="deliveryPrice">
            <img class="gem" src="/art/08-ui-icons/diamond.png" :alt="$t('Diamonds')" />
            {{ deliveryPrice.toLocaleString(lang) }}
          </template>
        </template>
      </button>
      <button v-if="busy" class="text-button" @click="cancel">{{ $t('Cancel') }}</button>
    </template>
    <dialog ref="info">
      <h2>{{ $t('Messenger guide') }}</h2>
      <p v-for="(hint, key) in hints" :key="key">
        <b>{{ $t(carriers[key]) }}</b> {{ $t(hint) }}
      </p>
      <button class="primary" @click="info.close()">{{ $t('Got it') }}</button>
    </dialog>
    <dialog ref="picker" class="sheet paper-picker" :aria-label="$t('Letter paper')" @close="closePicker">
      <PaperCarousel
        v-if="pickerOpen"
        v-model="paper"
        :body="draft.body"
        :locked="locked"
        :autoplay="autoplay"
        :busy="busy"
        :problem="problem"
        @close="picker.close()"
        @apply="applyPaper"
      >
        <template v-if="locked">
          {{ $t('Unlock 3 papers') }} <img class="gem" src="/art/08-ui-icons/diamond.png" :alt="$t('Diamonds')" />
          {{ paperPrice.toLocaleString(lang) }}
        </template>
        <template v-else>{{ $t(paper === 'classic' ? 'Use Classic' : 'Use paper') }}</template>
      </PaperCarousel>
    </dialog>
    <dialog ref="shortage" class="shortage">
      <h2>{{ $t('Not enough diamonds') }}</h2>
      <section class="panel">
        <div class="row">
          {{ $t('Needed') }}<b><img class="gem" src="/art/08-ui-icons/diamond.png" :alt="$t('Diamonds')" /> {{ needed.toLocaleString(lang) }}</b>
        </div>
        <div class="row">
          {{ $t('Balance') }} <span>{{ balance?.toLocaleString(lang) }}</span>
        </div>
      </section>
      <p v-if="storageError" class="error">{{ $t('Your browser couldn’t save a local draft.') }}</p>
      <button class="primary" :disabled="busy || storageError" @click="openWallet">
        {{ $t('Get diamonds') }}
      </button>
      <button class="text-button" @click="shortage.close()">{{ $t('Cancel') }}</button>
    </dialog>
    <dialog ref="unlock" class="paper-unlock" @cancel="busy && $event.preventDefault()">
      <h2>{{ $t('Unlock all 3 papers') }}</h2>
      <p>{{ $t('Moonlit post, Ocean letter and Snowy window.') }}</p>
      <section class="panel">
        <div class="row">
          {{ $t('Cost') }}
          <b><img class="gem" src="/art/08-ui-icons/diamond.png" :alt="$t('Diamonds')" /> {{ paperPrice.toLocaleString(lang) }}</b>
        </div>
        <div class="row">
          {{ $t('Balance') }} <span>{{ balance?.toLocaleString(lang) }}</span>
        </div>
      </section>
      <p v-if="problem" class="error">{{ $t(problem) }}</p>
      <button class="primary" :disabled="busy" @click="buy">{{ $t('Unlock') }}</button>
      <button class="text-button" :disabled="busy" @click="unlock.close()">{{ $t('Cancel') }}</button>
    </dialog>
    <dialog ref="guide" class="sheet flip-guide">
      <div class="row">
        <h2>{{ $t('Tap to flip') }}</h2>
        <button class="link" @click="guide.close()">{{ $t('Skip') }}</button>
      </div>
      <Postcard v-if="draft.mediaId" :key="draft.mediaId" :item="draft" guide /><button
        class="primary"
        @click="guide.close()"
      >
        {{ $t('Got it') }}
      </button>
    </dialog>
    <dialog ref="review" class="sheet review-sheet" @cancel="busy && $event.preventDefault()">
      <header class="page-header">
        <button class="icon" :disabled="busy" :aria-label="$t('Back')" @click="review.close()">
          <img src="/assets/back.svg" alt="" />
        </button>
        <h1>{{ $t(isPublic ? 'Review bottle' : 'Review letter') }}</h1>
      </header>
      <Postcard v-if="ready" :key="draft.requestId" :item="draft" :letter-first="isPublic && !!draft.body.trim()">
        <div class="row author">
          <div class="face-icon">
            <MediaImage size="thumb" v-if="!isPublic && pal?.avatarId" :id="pal.avatarId" />
            <img v-else :src="'./art/02-messengers/messenger-' + draft.carrier + '.webp'" alt="" />
          </div>
          <div class="grow">
            <b>{{ isPublic ? $t(draft.topic) : $t('To {name}').replace('{name}', pal?.displayName) }}</b>
            <p v-if="quote && !isPublic">
              {{ dateTime(quote.arrivalAt, quote.zone) }} · <bdi>{{ quote.zone }}</bdi>
            </p>
            <p v-else>{{ $t('Public under your name. Reviewed before publication.') }}</p>
            <small>{{ $t(papers[draft.paper]) }} · {{ $t(classic ? 'Free' : 'Owned') }}</small>
          </div>
        </div>
      </Postcard>
      <label class="tick" v-if="isPublic"
        ><input type="checkbox" v-model="confirmPublic" />{{ $t('Publish under my name') }}</label
      >
      <p v-if="problem" class="error">{{ $t(problem) }}</p>
      <button v-if="uncertain" class="primary" :disabled="busy" @click="check">
        {{ $t('Check submission') }}
      </button>
      <button v-else class="primary" @click="send" :disabled="busy || (isPublic && !confirmPublic)">
        {{ $t(isPublic ? 'Submit for review' : 'Send') }}
        <template v-if="quote?.expectedPrice">
          <img class="gem" src="/art/08-ui-icons/diamond.png" :alt="$t('Diamonds')" />
          {{ quote.expectedPrice.toLocaleString(lang) }}
        </template>
        <template v-else> · {{ $t('Free') }}</template>
      </button>
    </dialog>
  </main>
</template>
