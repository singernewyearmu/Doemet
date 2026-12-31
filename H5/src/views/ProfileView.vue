<script setup>
import { ref, inject, onActivated, watch } from 'vue'
import { user, api } from '../services/api.js'
import { useTask } from '../services/task.js'
import MediaImage from '../components/MediaImage.vue'
import LoadState from '../components/LoadState.vue'
import OwnMomentDialog from '../components/OwnMomentDialog.vue'
const entries = ref([])
const detail = ref(null)
const updates = inject('pageUpdates')
const returning = inject('returning')
let loaded = false
const { run, busy, problem } = useTask()
function load() {
  run(async (signal) => {
    const [profile, moments] = await Promise.all([
      api('users/me', { signal }),
      api('discover?scope=mine', { signal })
    ])
    if (signal.aborted || profile.id !== user.value?.id) return
    user.value = profile
    entries.value = moments
    loaded = true
  })
}
onActivated(() => {
  if (!returning.value || !loaded) load()
})
watch(updates.deletedMomentId, id => {
  entries.value = entries.value.filter(item => item.id !== id)
})
watch(updates.changedMoment, item => {
  if (!item || item.ownerId !== user.value?.id) return
  const existing = entries.value.find(post => post.id === item.id)
  if (existing) Object.assign(existing, item)
})
</script>

<template>
  <main v-if="user" class="page profile">
    <div class="cover">
      <MediaImage size="card" v-if="entries[0]?.mediaId" :id="entries[0].mediaId" :alt="$t('Your latest moment')" />
      <MediaImage v-else-if="user.attributes?.coverId" :id="user.attributes.coverId" />
      <RouterLink class="icon" to="/account/settings" :aria-label="$t('Settings')"
        ><img src="/assets/settings.svg" alt=""
      /></RouterLink>
    </div>
    <div class="row profile-tools">
      <RouterLink class="avatar" :to="'/person/' + user.id" :aria-label="$t('View public profile')">
        <MediaImage size="thumb" v-if="user.avatarId" :id="user.avatarId" :alt="$t('Your photo')" />
        <span v-else>{{ user.displayName?.slice(0, 1) }}</span>
      </RouterLink>
      <RouterLink class="edit" to="/account/edit">{{ $t('Edit profile') }}</RouterLink>
    </div>
    <h1 dir="auto">{{ user.displayName }}</h1>
    <p class="bio" dir="auto">{{ user.bio || $t('Add a little about yourself.') }}</p>
    <div class="profile-shortcuts">
      <RouterLink to="/saved"
        ><img src="/assets/saved.svg" alt="" />{{ $t('Saved') }}</RouterLink
      >
      <RouterLink to="/account/drafts"><img src="/assets/drafts.svg" alt="" />{{ $t('Drafts') }}</RouterLink>
    </div>
    <RouterLink class="wallet" to="/account/wallet">
      <div class="wallet-gem"><img src="/art/08-ui-icons/diamond.png" width="68" height="68" alt="" /></div>
      <span
        >{{ $t('Wallet') }}<small>{{ $t('Diamonds') }}</small></span
      ><img src="/assets/wallet-arrow.svg" alt="" />
    </RouterLink>
    <div class="row my-moments">
      <h2>{{ $t('My moments') }}</h2>
      <RouterLink class="icon glass" to="/post" :aria-label="$t('Post a moment')"
        ><img src="/assets/add.svg" alt=""
      /></RouterLink>
    </div>
    <LoadState :problem="problem" :busy="busy" @retry="load">
      <div v-if="entries.length" class="gallery">
        <div v-for="item in entries" :key="item.id" class="moment-tile">
          <MediaImage size="card" v-if="item.mediaId" :id="item.mediaId" :alt="item.body" />
          <button
            :aria-label="item.title || item.body || $t('My moment')"
            aria-haspopup="dialog"
            @click="detail.open(item)"
          >
            <span v-if="!item.mediaId" dir="auto">{{ item.body || item.title }}</span>
          </button>
        </div>
      </div>
      <p v-else class="hint">{{ $t('Your photos will appear here.') }}</p>
    </LoadState>
    <OwnMomentDialog ref="detail" />
  </main>
</template>
