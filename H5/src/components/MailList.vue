<script setup>
import { user } from '../services/api.js'
import { caption, isPendingBottle } from '../services/content.js'
import { journeyTime, t } from '../services/language.js'
import MediaImage from './MediaImage.vue'

defineProps({ entries: Array, box: String })

const messengers = {
  pigeon: { name: 'Pigeon', icon: 'bird' },
  bat: { name: 'Night bat', icon: 'moon-star' },
  letter: { name: 'Long letter', icon: 'scroll-text' },
  whisper: { name: 'Whisper', icon: 'wind' }
}

function incomingStatus(item) {
  if (item.carrier === 'whisper') return t('A whisper is unfolding…')
  const remaining = journeyTime(item)
  if (!remaining) return t('In flight')
  return t('Flying to you') + ' · ' + remaining
}
</script>

<template>
  <template v-for="item in entries" :key="item.id">
    <RouterLink
      v-if="box === 'travelling' && item.senderId === user.id"
      class="list-row mail travelling outgoing"
      :to="{ path: '/letter/' + item.id, query: { box } }"
    >
      <span class="carrier-icon">
        <img class="line-icon" :src="'./art/08-ui-icons/' + messengers[item.carrier].icon + '.svg'" alt="" />
      </span>
      <div class="grow">
        <b>{{ $t('To {name}').replace('{name}', item.peerName) }}</b>
        <small>{{ $t(messengers[item.carrier].name) }} · {{ $t('Pending') }}</small>
      </div>
      <img class="line-icon next" src="/art/08-ui-icons/chevron-right.svg" alt="" />
    </RouterLink>

    <div v-else-if="box === 'inbox' || box === 'travelling'" class="list-row mail incoming"
      :class="{ travelling: box === 'travelling' }">
      <RouterLink class="face-icon" :to="'/person/' + item.senderId"
        :aria-label="$t('View public profile') + ' · ' + item.peerName">
        <MediaImage size="thumb" v-if="item.avatarId" :id="item.avatarId" />
        <span v-else>{{ item.peerName?.[0] }}</span>
      </RouterLink>
      <RouterLink class="mail-body" :to="{ path: '/letter/' + item.id, query: { box } }">
        <div class="grow">
          <div class="mail-title">
            <b dir="auto">{{ item.peerName }}</b>
            <em v-if="!item.readAt && item.status === 'arrived'">{{ $t('New') }}</em>
          </div>
          <small v-if="item.status === 'travelling'">{{ incomingStatus(item) }}</small>
          <small v-else dir="auto">{{ item.body || $t(caption(item.status)) }}</small>
        </div>
        <img v-if="item.status === 'travelling'" class="line-icon"
          :src="'./art/08-ui-icons/' + messengers[item.carrier].icon + '.svg'" alt="" />
        <div v-else-if="item.mediaId" class="thumb"><MediaImage size="thumb" :id="item.mediaId" /></div>
      </RouterLink>
    </div>

    <RouterLink v-else class="list-row mail" :to="{ path: '/letter/' + item.id, query: { box } }">
      <template v-if="isPendingBottle(item)">
        <div class="face-icon">
          <img src="/art/02-messengers/messenger-bottle.webp" alt="" />
        </div>
        <div class="grow">
          <b>{{ $t('Your public bottle') }}</b>
          <small>{{ $t(item.topic) }} · {{ $t(item.isDelayed ? 'Delayed' : 'Pending') }}</small>
        </div>
        <img src="/assets/wallet-arrow.svg" alt="" />
      </template>
      <template v-else>
        <div class="face-icon">
          <MediaImage size="thumb" v-if="item.avatarId" :id="item.avatarId" /><img
            v-else
            :src="'./art/02-messengers/messenger-' + (item.carrier || 'bottle') + '.webp'"
            alt=""
          />
        </div>
        <div class="grow">
          <b dir="auto">{{ item.peerName || item.displayName }}</b>
          <em v-if="!item.readAt && item.recipientId === user.id && item.status === 'arrived'">{{ $t('New') }}</em>
          <small v-if="item.topic">{{ $t(item.topic) }} · {{ $t(item.isDelayed ? 'Delayed' : caption(item.status)) }}</small>
          <small v-else dir="auto">{{ item.body || $t(caption(item.status)) }}</small>
        </div>
        <div v-if="item.mediaId" class="thumb"><MediaImage size="thumb" :id="item.mediaId" /></div>
      </template>
    </RouterLink>
  </template>
</template>

<style scoped>
.mail.incoming,
.mail.outgoing {
  min-height: 88px;
  margin-top: 0;
  padding: 0;
  text-align: start;
  border-color: #ffffff0c;
}
.mail.outgoing {
  padding-block: 12px;
  border-color: #473a54;
}
.mail-body {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 12px;
  min-width: 0;
  min-height: 87px;
  padding-block: 12px;
}
.carrier-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 55px;
  height: 55px;
  border-radius: 50%;
  background: #343143;
}
.mail .line-icon {
  flex: none;
}
.next:dir(rtl) {
  transform: scaleX(-1);
}
.mail-title {
  display: flex;
  align-items: center;
  gap: 8px;
}
.mail-title em {
  flex: none;
  padding: 2px 5px;
  min-width: 32px;
  line-height: 14px;
  font-size: 10px;
  text-align: center;
}
.mail:is(.incoming, .outgoing) b {
  display: block;
  font-size: 16px;
  font-weight: 600;
  line-height: 22px;
}
.mail-title b {
  min-width: 0;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.mail:is(.incoming, .outgoing) small {
  display: block;
  color: #c4b1cc;
  font-size: 13px;
  line-height: 20px;
  margin-top: 6px;
}
</style>
