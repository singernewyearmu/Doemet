<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { user, api, logout, clearSession, appleAccount } from '../services/api.js'
import { useTask } from '../services/task.js'
import MediaImage from '../components/MediaImage.vue'
import PageHeader from '../components/PageHeader.vue'
import LoadState from '../components/LoadState.vue'
import { dateTime, lang, setAppLanguage } from '../services/language.js'
import { zones, caption, carriers } from '../services/content.js'
import { deleteDraft, loadDrafts } from '../services/drafts.js'
const section = useRoute().params.section
const router = useRouter()
const updates = inject('pageUpdates')
const showToast = inject('showToast')
const titles = {
  reports: 'My reports',
  blocked: 'Blocked users',
  delete: 'Delete account',
  delivery: 'Delivery settings',
  settings: 'Settings & account',
  wallet: 'Diamonds',
  drafts: 'Drafts',
  friends: 'Connections'
}
const { busy, problem, run } = useTask()
const historyTitles = {
  apple_purchase: 'Diamond purchase',
  delivery: 'Letter delivery',
  delivery_refund: 'Delivery refund',
  paper_pack: 'Paper theme pack'
}
const unblockDialog = ref()
const records = ref([]),
  historyDialog = ref(),
  deletion = ref(),
  password = ref(''),
  cities = ref([])
const city = ref(user.value.attributes.cityId || ''),
  zone = ref(user.value.attributes.timeZone || '')
const drafts = ref([]),
  discard = ref(),
  selected = ref()
function unblock(id) {
  run(async (signal) => {
    await api('users/' + id + '/block', { method: 'DELETE', signal })
    records.value = records.value.filter((x) => x.id !== id)
    unblockDialog.value.close()
  })
}
function delivery() {
  run(async (signal) => {
    user.value = await api('users/me', {
      body: { timeZone: zone.value, cityId: city.value },
      method: 'PATCH',
      signal
    })
    if (router.options.history.state?.back === '/account/settings') router.back()
    else router.replace('/account/settings')
  })
}
function confirmDelete() {
  run(async (signal) => {
    if (user.value.appleAccount) {
      try {
        await appleAccount('delete', signal)
      } catch (error) {
        if (error.code === 'CANCELLED') return
        throw error
      }
    } else {
      await api('users/me/delete', { body: { password: password.value, confirm: true }, signal })
    }
    password.value = ''
    clearSession()
    router.replace('/login')
  })
}
function clearDraft() {
  run(async (signal) => {
    await deleteDraft(selected.value.requestId, signal)
    drafts.value = await loadDrafts(signal)
    if (!signal.aborted) discard.value.close()
  })
}
const contacts = ref([])
const mode = ref('Pen pals')
const emptyContacts = {
  'Pen pals': 'No pen pals yet',
  Requests: 'No requests yet',
  Sent: 'No sent requests'
}
const { purchase, purchasing } = inject('purchases')
const balance = updates.balance
const currency = ref('COIN')
const products = ref([])
function formatPrice(product) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: product.priceCurrency
  }).format(product.price)
}
if (section === 'wallet') {
  watch(updates.purchase, (entry) => {
    if (!entry || records.value.some(item => item.id === entry.id)) return
    if (entry.currency && entry.currency !== currency.value) {
      currency.value = entry.currency
      records.value = []
      load()
    }
    records.value = [entry, ...records.value].slice(0, 100)
  })
}
const signOutDialog = ref(null)
if (section === 'drafts') {
  watch(updates.drafts, list => {
    if (list) drafts.value = list
  })
}
if (section === 'friends') {
  watch(updates.contact, change => {
    if (!change) return
    const { person, connected, request } = change
    const index = contacts.value.findIndex(item => item.person.id === person.id)
    if (!connected && !request) {
      if (index >= 0) contacts.value.splice(index, 1)
      return
    }
    const row = contactRow(person, connected ? null : request)
    if (index < 0) contacts.value.unshift(row)
    else contacts.value[index] = row
  })
}
const filtered = computed(() => contacts.value.filter(item => item.tab === mode.value))
const incomingCount = computed(() => contacts.value.filter(item => item.tab === 'Requests').length)
function contactRow(person, request) {
  if (!request) return { person, tab: 'Pen pals', note: person.bio }
  const tab = request.senderId === person.id ? 'Requests' : 'Sent'
  return { person, tab, note: request.message, expired: request.status === 'expired' }
}
async function requestRow({ id, request }, signal) {
  try {
    const person = await api('users/' + id, { signal })
    if (person.id !== id || person.profileOnly || person.relationship === 'blocked') return
    if (['friends', 'connected'].includes(person.relationship)) return contactRow(person)
    return contactRow(person, request)
  } catch (error) {
    if (![403, 404].includes(error.status)) throw error
  }
}
async function loadFriends(signal) {
  const me = user.value.id
  const [pals, history] = await Promise.all([
    api('users/me/friends', { signal }),
    api('users/me/requests', { signal })
  ])
  if (signal.aborted) return
  const rows = pals.map(person => contactRow(person))
  const seen = new Set(pals.map(person => person.id))
  const visible = []
  // 待处理申请优先，其余历史按时间倒序。即使最近一条已关闭，也不能让更早的过期申请重新出现。
  for (const request of history) {
    const outgoing = request.senderId === me
    if (!outgoing && request.recipientId !== me) continue
    const id = outgoing ? request.recipientId : request.senderId
    if (!id || id === me || seen.has(id)) continue
    seen.add(id)
    if (request.status === 'pending' || (outgoing && request.status === 'expired')) {
      visible.push({ id, request })
    }
  }
  // 申请接口不含姓名和头像，按对方账号分批读取可见资料，保持列表顺序。
  const batchSize = 6
  for (let start = 0; start < visible.length; start += batchSize) {
    const batch = visible.slice(start, start + batchSize)
    const result = await Promise.all(batch.map(item => requestRow(item, signal)))
    if (signal.aborted) return
    for (const row of result) {
      if (row) rows.push(row)
    }
  }
  contacts.value = rows
}
function load() {
  if (section === 'delivery')
    run(async (signal) => {
      cities.value = await api('letters/cities', { signal })
    })
  if (section === 'friends') run(loadFriends)
  if (section === 'wallet')
    run(async (signal) => {
      const previous = updates.purchase.value
      const [wallet, catalog, ledger] = await Promise.all(
        ['wallet', 'wallet/products', 'wallet/transactions'].map((path) => api(path, { signal }))
      )
      if (signal.aborted) return
      products.value = catalog.filter(item => item.productId && Number(item.price) > 0 && item.priceCurrency)
      // 加载期间若有补单到账，旧请求不能覆盖最新余额。
      const latest = updates.purchase.value
      if (!latest || previous === latest) {
        balance.value = Number(wallet.balance)
        currency.value = wallet.currency ?? 'COIN'
      } else {
        currency.value = latest.currency ?? 'COIN'
        if (!ledger.some(item => item.id === latest.id)) ledger.unshift(latest)
      }
      records.value = ledger.filter(item => !item.currency || item.currency === currency.value)
    })
  if (section === 'drafts')
    run(async (signal) => {
      drafts.value = await loadDrafts(signal)
    })
  if (['reports', 'blocked'].includes(section))
    run(async (signal) => {
      records.value = await api(section === 'reports' ? 'reports' : 'users/me/blocked', { signal })
    })
}
onMounted(load)
function changeLanguage(event) {
  const select = event.target
  if (setAppLanguage(select.value)) return
  select.value = lang.value
  showToast('Could not save the language. Your previous language is kept. Try again.')
}
function signOut() {
  run(async (signal) => {
    await logout(signal)
    router.replace('/login')
  })
}
</script>
<template>
  <main class="page account" :class="{ 'account-settings': section === 'settings' }">
    <PageHeader :title="titles[section]" back="/profile">
      <button
        v-if="section === 'wallet'"
        :disabled="busy || !!problem"
        class="icon glass"
        :aria-label="$t('History')"
        @click="historyDialog.showModal()"
      >
        <img class="line-icon" src="/art/08-ui-icons/receipt-text.svg" alt="" />
      </button>
    </PageHeader>
    <LoadState v-if="!['wallet', 'friends'].includes(section)" :busy="busy" :problem="problem" @retry="load" />
    <template v-if="section === 'delivery'"
      ><label
        >{{ $t('Your city')
        }}<select v-model="city">
          <option value="">{{ $t('Choose') }}</option>
          <option v-for="key in cities" :key="key" :value="key">{{ $t(caption(key)) }}</option>
        </select></label
      ><label
        >{{ $t('Your time zone')
        }}<select v-model="zone">
          <option value="">{{ $t('Choose') }}</option>
          <option v-for="key in zones" :key="key">{{ key }}</option>
        </select></label
      >
      <p class="hint">{{ $t('Private. Only used for delivery.') }}</p>
      <button class="primary" :disabled="busy" @click="delivery">{{ $t('Save') }}</button></template
    >
    <template v-if="section === 'blocked' || section === 'reports'">
      <section v-if="!records.length && !busy && !problem" class="empty safety-empty">
        <img
          class="line-icon"
          :src="section === 'reports' ? './art/08-ui-icons/flag.svg' : './art/08-ui-icons/shield-check.svg'"
          alt=""
        />
        <h2>{{ $t(section === 'reports' ? 'No reports yet' : 'No blocked people') }}</h2>
      </section>
      <dialog v-if="section === 'blocked'" ref="unblockDialog">
        <h2>
          {{ $t('Unblock') }} <bdi>{{ selected?.displayName }}</bdi>
        </h2>
        <p>{{ $t('Unblocking does not restore your connection.') }}</p>
        <p class="error" v-if="problem">{{ $t(problem) }}</p>
        <button class="primary" :disabled="busy" @click="unblock(selected.id)">{{ $t('Unblock') }}</button>
        <button class="text-button" :disabled="busy" @click="unblockDialog.close()">{{ $t('Cancel') }}</button>
      </dialog>
      <div v-for="item in records" :key="item.id" class="list-row">
        <template v-if="section === 'blocked'"
          ><b>{{ item.displayName }}</b
          ><button
            class="pill"
            :disabled="busy"
            @click="
              () => {
                selected = item
                unblockDialog.showModal()
              }
            "
          >
            {{ $t('Unblock') }}
          </button></template
        >
        <div v-else>
          {{ $t(item.reason) }} · {{ $t(caption(item.status)) }}
          <small>{{ dateTime(item.createdAt) }}</small>
        </div>
      </div>
      <a href="mailto:doemet@gmail.com" class="text-button">{{ $t('Support & appeals') }}</a>
    </template>
    <section v-if="section === 'delete'" class="stack">
      <p>
        {{
          $t(
            'This will sign you out on all devices and disable your account. Your remaining diamonds and paper access will become unavailable. Contact support about charges before submitting.'
          )
        }}
      </p>
      <p>
        {{ $t('Deletion requests are reviewed. Records may be retained while your request is processed.') }}
      </p>
      <a href="mailto:doemet@gmail.com">{{ $t('Contact support') }}</a>
      <p v-if="user?.canRequestDeletion === false">{{ $t('Deletion is unavailable for this account.') }}</p>
      <p v-else-if="user?.appleAccount">{{ $t('Confirm your identity with Apple to continue.') }}</p>
      <label v-else
        >{{ $t('Password') }}<input type="password" v-model="password" autocomplete="current-password"
      /></label>
      <button
        class="secondary danger"
        :disabled="user?.canRequestDeletion === false || (!user?.appleAccount && !password) || busy"
        @click="deletion.showModal()"
      >
        {{ $t('Request deletion') }}
      </button>
      <dialog ref="deletion">
        <p>{{ $t('Disable your account and submit a deletion request?') }}</p>
        <p v-if="problem" class="error">{{ $t(problem) }}</p>
        <button class="primary" :disabled="busy" @click="confirmDelete">{{ $t('Confirm') }}</button
        ><button class="text-button" @click="deletion.close()">{{ $t('Cancel') }}</button>
      </dialog>
    </section>
    <template v-if="section === 'settings'">
      <label class="settings-language">
        {{ $t('Language') }}
        <select :value="lang" :aria-label="$t('App language')" :disabled="busy" @change="changeLanguage">
          <option value="en" lang="en">English</option>
          <option value="ar" lang="ar">العربية</option>
        </select>
      </label>
      <h2>{{ $t('Safety') }}</h2>
      <RouterLink to="/account/reports" class="list-row"
        >{{ $t('Your reports') }}<img src="/assets/next.svg" alt=""
      /></RouterLink>
      <RouterLink to="/account/blocked" class="list-row"
        >{{ $t('Blocked people') }}<img src="/assets/next.svg" alt=""
      /></RouterLink>
      <RouterLink to="/community-guidelines" class="list-row"
        >{{ $t('Community guidelines') }}<img src="/assets/next.svg" alt=""
      /></RouterLink>
      <RouterLink class="list-row" to="/privacy"
        >{{ $t('Privacy policy') }}<img src="/assets/next.svg" alt=""
      /></RouterLink>
      <RouterLink class="list-row" to="/terms"
        >{{ $t('Terms of service') }}<img src="/assets/next.svg" alt=""
      /></RouterLink>
      <button class="list-row sign-out" @click="signOutDialog.showModal()">
        {{ $t('Sign out') }}<img src="/assets/next.svg" alt="" />
      </button>
      <RouterLink to="/account/delete" class="list-row danger"
        >{{ $t('Delete account') }}<img src="/assets/trash.svg" alt=""
      /></RouterLink>
      <dialog ref="signOutDialog">
        <h2>{{ $t('Sign out?') }}</h2>
        <p>{{ $t(user?.appleAccount ? 'You can sign back in with Apple.' : 'You can sign back in with your email and password.') }}</p>
        <p v-if="problem" class="error" role="alert">{{ $t(problem) }}</p>
        <button class="primary" :disabled="busy" @click="signOut">{{ $t('Sign out') }}</button>
        <button class="text-button" :disabled="busy" @click="signOutDialog.close()">{{ $t('Cancel') }}</button>
      </dialog>
    </template>
    <template v-if="section === 'drafts'">
      <section v-if="!busy && !problem && !drafts.length" class="empty drafts-empty">
        <img src="/art/02-messengers/messenger-letter.webp" width="102" alt="" />
        <h2>{{ $t('No drafts yet') }}</h2>
      </section>
      <div v-for="item in drafts" :key="item.requestId" class="list-row">
        <img :src="'./art/02-messengers/messenger-' + item.carrier + '.webp'" width="44" alt="" />
        <RouterLink :to="{ path: '/write', query: { draft: item.requestId } }" class="grow"
          >{{ $t(carriers[item.carrier])
          }}<small dir="auto">{{ item.body.slice(0, 100) || $t('Photo') }}</small></RouterLink
        ><button
          class="icon"
          v-if="!item.pending"
          :aria-label="$t('Delete draft')"
          @click="
            () => {
              selected = item
              discard.showModal()
            }
          "
        >
          ×
        </button>
      </div>
      <RouterLink class="primary" to="/write">{{ $t('Write a letter') }}</RouterLink>
      <dialog ref="discard">
        <h2>{{ $t('Delete draft?') }}</h2>
        <p v-if="problem" class="error">{{ $t(problem) }}</p>
        <button class="primary" :disabled="busy" @click="clearDraft">{{ $t('Delete') }}</button
        ><button class="text-button" @click="discard.close()">{{ $t('Cancel') }}</button>
      </dialog>
    </template>
    <dialog v-if="section === 'wallet'" ref="historyDialog" class="ledger">
      <h2>{{ $t('Payment history') }}</h2>
      <p v-if="!records.length">{{ $t('Nothing here yet.') }}</p>
      <div class="list-row" v-for="record in records" :key="record.id">
        <div>
          {{ $t(historyTitles[record.type] || caption(record.type))
          }}<small>{{ dateTime(record.createdAt) }}</small>
        </div>
        <b dir="ltr" :class="{ credit: Number(record.amount) > 0 }"
          >{{ Number(record.amount) > 0 ? '+' : '' }}{{ record.amount }}</b
        >
      </div>
      <button class="primary" @click="historyDialog.close()">{{ $t('Done') }}</button>
    </dialog>
    <template v-if="section === 'wallet'">
      <LoadState :busy="busy" :problem="problem" @retry="load">
        <div class="balance">
          <img src="/art/08-ui-icons/diamond.png" width="112" height="112" alt="" /><strong>{{
            balance
          }}</strong
          >{{ $t('Your balance') }}
        </div>
        <button
          v-for="product in products"
          :key="product.productId"
          class="wallet product"
          :disabled="!!purchasing"
          :aria-busy="purchasing === product.productId"
          @click="purchase(product.productId)"
        >
          <img src="/art/08-ui-icons/diamond.png" width="34" height="34" alt="" />
          <strong dir="ltr">{{ Number(product.grantAmount) }}</strong>
          <span>{{ $t('Diamonds') }}</span>
          <bdi class="pack-price" dir="ltr">
            <i v-if="purchasing === product.productId" class="spinner" :aria-label="$t('Loading')"></i>
            <template v-else>{{ formatPrice(product) }}</template>
          </bdi>
        </button>
      </LoadState>
    </template>
    <template v-if="section === 'friends'">
      <div class="segments connection-tabs" role="tablist" :aria-label="$t('Connections')">
        <button
          v-for="tab in ['Pen pals', 'Requests', 'Sent']"
          :key="tab"
          role="tab"
          :aria-selected="mode === tab"
          :aria-pressed="mode === tab"
          @click="mode = tab"
        >
          <span>{{ $t(tab) }}</span>
          <span v-if="tab === 'Requests' && incomingCount" class="request-count">{{ incomingCount }}</span>
        </button>
      </div>
      <LoadState :busy="busy" :problem="problem" @retry="load">
        <div v-if="!filtered.length" class="empty contacts-empty">
          <img src="/art/02-messengers/messenger-pigeon.webp" width="112" height="112" alt="" />
          <h2>{{ $t(emptyContacts[mode]) }}</h2>
          <RouterLink v-if="mode === 'Pen pals'" class="primary" to="/discover">{{
            $t('Explore moments')
          }}</RouterLink>
        </div>
        <RouterLink
          v-for="item in filtered"
          :key="item.person.id"
          :to="'/person/' + item.person.id"
          class="list-row contact-row"
          :class="item.tab === 'Pen pals' ? 'pal' : 'request'"
        >
          <span class="face-icon">
            <MediaImage v-if="item.person.avatarId" size="thumb" :id="item.person.avatarId" />
            <template v-else>{{ item.person.displayName?.[0] || '?' }}</template>
          </span>
          <span class="grow">
            <b><bdi>{{ item.person.displayName || $t('Doemet member') }}</bdi></b>
            <small v-if="item.note"><bdi>{{ item.note }}</bdi></small>
            <small v-else-if="item.expired">{{ $t('Expired') }}</small>
          </span>
          <img src="/assets/next.svg" width="20" height="20" alt="" />
        </RouterLink>
      </LoadState>
    </template>
  </main>
</template>

<style scoped>
.account .connection-tabs {
  --button: linear-gradient(105deg, #ff70d1, #c46afa 55%, #ffbf59);
  margin-bottom: 16px;
  gap: 8px;
}
.connection-tabs button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 48px;
  padding: 8px 4px;
  border-radius: 16px;
  font-size: 13px;
  line-height: 1.35;
}
.connection-tabs button[aria-selected='true'] {
  font-weight: 600;
}
.request-count {
  flex: none;
  display: grid;
  place-items: center;
  min-width: 20px;
  min-height: 20px;
  padding-inline: 4px;
  border-radius: 10px;
  font-size: 11px;
  background: #ffffff26;
}
.contact-row {
  min-height: 95px;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #44384f;
  text-align: start;
}
.contact-row .face-icon {
  width: 54px;
  height: 54px;
}
.contact-row b,
.contact-row small {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.contact-row b {
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
}
.contact-row small {
  margin-block-start: 8px;
  font-size: 12px;
  line-height: 18px;
}
.contacts-empty {
  min-height: min(460px, 65vh);
  justify-content: center;
  padding-block: 24px;
}
.contacts-empty h2 {
  margin-top: 24px;
  font-size: 20px;
}
@media (max-width: 350px) {
  .connection-tabs button {
    gap: 4px;
    font-size: 12px;
  }
}
</style>
