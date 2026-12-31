<script setup>
import { onBeforeUnmount, provide, ref, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sessionExpired, user } from './services/api.js'
import { useNavigation } from './services/navigation.js'
import { usePurchases } from './services/purchases.js'
import './styles/navigation.css'
const screen = ref()
const { activeSlot, slots, revision, updates } = useNavigation(screen)
const rootPages = 'EmailView,DiscoverView,LiveView,InboxView,ProfileView'
const route = useRoute()
const router = useRouter()
const toast = shallowRef(null)
let toastTimer

function clearToast() {
  clearTimeout(toastTimer)
  toast.value?.host.removeEventListener('close', clearToast)
  toast.value = null
}

// 弹窗在浏览器顶层，提示跟随当前弹窗。拉黑等跨页面提示挂在页面外层。
function showToast(message, host = document.querySelector('dialog[open]') || document.body) {
  clearToast()
  toast.value = { message, host }
  if (host !== document.body) host.addEventListener('close', clearToast)
  toastTimer = setTimeout(clearToast, 3200)
}
provide('showToast', showToast)
provide('purchases', usePurchases(showToast, updates))
async function onSessionExpired(event) {
  await router.replace('/login')
  showToast(event.detail, document.body)
}
sessionExpired.addEventListener('expired', onSessionExpired)
onBeforeUnmount(() => {
  sessionExpired.removeEventListener('expired', onSessionExpired)
  clearToast()
})

const tabs = [
  { name: 'discover', title: 'Discover' },
  { name: 'live', title: 'Live' },
  { name: 'inbox', title: 'Letters' },
  { name: 'profile', title: 'Profile' }
]
</script>

<template>
  <div class="navigation">
    <div class="status-art" aria-hidden="true">
      <span>9:41</span>
      <img src="/assets/cellular.png" width="18" height="12" alt="" />
      <img src="/assets/wifi.png" width="16" height="12" alt="" />
      <img src="/assets/battery.png" width="25" height="12" alt="" />
    </div>
    <div ref="screen" class="screen" :class="'screen-' + route.name">
      <div class="status-bar" aria-hidden="true"></div>
      <RouterView v-slot="{ Component }">
        <KeepAlive
          v-for="slot in slots"
          :key="slot === 'root' ? 'root-' + revision : slot"
          :include="slot === 'root' ? rootPages : undefined"
        >
          <component
            v-if="slot === activeSlot && (user || (!route.meta.private && !route.meta.tab))"
            :is="Component"
            :key="route.path"
          />
        </KeepAlive>
      </RouterView>
      <nav v-if="user && route.meta.tab" class="tab-bar" :aria-label="$t('Main navigation')">
        <RouterLink
          v-for="tab in tabs"
          :key="tab.name"
          :to="{ name: tab.name }"
          replace
          :aria-label="$t(tab.title)"
        >
          <span>
            <img :src="'./assets/' + tab.name + (route.name === tab.name ? '-selected' : '') + '.svg'" alt="" />
          </span>
        </RouterLink>
      </nav>
    </div>
  </div>
  <Teleport v-if="toast" :to="toast.host">
    <span class="app-toast" role="status" aria-live="polite" aria-atomic="true">{{ $t(toast.message) }}</span>
  </Teleport>
</template>

<style scoped>
.app-toast {
  position: fixed;
  z-index: 100;
  top: calc(var(--viewport-top) + var(--visible-height) / 2);
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  width: max-content;
  max-width: min(316px, calc(100% - 36px));
  padding: 14px 18px;
  border: 1px solid transparent;
  border-radius: 20px;
  background: linear-gradient(115deg, #392843, #241e37) padding-box, var(--button) border-box;
  box-shadow: 0 10px 36px #09051366;
  color: #fff8ff;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.45;
  text-align: start;
  overflow-wrap: anywhere;
  pointer-events: none;
}
.app-toast::before {
  content: '';
  flex: none;
  width: 22px;
  height: 22px;
  background: var(--button);
  -webkit-mask: url('/art/08-ui-icons/sparkles.svg') center / contain no-repeat;
  mask: url('/art/08-ui-icons/sparkles.svg') center / contain no-repeat;
}
dialog > .app-toast {
  top: 50%;
}
@media (prefers-reduced-motion: no-preference) {
  .app-toast {
    animation: toast-in 180ms ease-out;
  }
  @keyframes toast-in {
    from { opacity: 0; transform: translate(-50%, -50%) scale(.94); }
  }
}
</style>
