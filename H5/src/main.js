import { installNative, invoke, native } from './services/native.js'
import { createApp, nextTick, watch } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import { routes } from './routes.js'
import { api, user, hasSession } from './services/api.js'
import { syncDrafts, syncHiddenLetters } from './services/drafts.js'
import { consent } from './services/consent.js'
import { installViewport } from './services/viewport.js'
import './styles/home.css'
import './styles/flow.css'
import { followDeviceLanguage, t } from './services/language.js'

installNative()
const router = createRouter({ history: createWebHashHistory(), routes })
router.beforeEach((to) => {
  if (to.meta.private || to.meta.tab) {
    if (!consent.value) return '/welcome'
    if (!user.value) return hasSession() ? '/' : '/login'
    if (!user.value.onboardingCompletedAt && to.name !== 'setup') return '/setup'
    if (user.value.onboardingCompletedAt && to.name === 'setup') return '/discover'
  }
  if (to.name === 'email' && !consent.value) return '/login'
  if (user.value && ['splash', 'welcome', 'guidelines', 'login', 'email'].includes(to.name)) return '/discover'
})

// 登录和恢复会话时迁移当前账号的旧记录。失败时保留本机副本，打开信箱或草稿箱会重试。
watch(
  () => user.value?.id,
  (id, previous, cleanUp) => {
    if (!id) return
    const controller = new AbortController()
    // 静止页面也能发现异地登录。网络中断只等待下次检查，由接口统一处理凭据失效。
    let checking = false
    async function checkSession() {
      if (checking || document.hidden || controller.signal.aborted) return
      checking = true
      try {
        await api('session', { signal: controller.signal })
      } catch {
        // 不因断网或临时服务错误退出账号。
      } finally {
        checking = false
      }
    }
    const timer = setInterval(checkSession, 15000)
    document.addEventListener('visibilitychange', checkSession)
    window.addEventListener('online', checkSession)
    cleanUp(() => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', checkSession)
      window.removeEventListener('online', checkSession)
      controller.abort()
    })
    void Promise.allSettled([syncDrafts(), syncHiddenLetters(controller.signal)])
  }
)
followDeviceLanguage()
installViewport()
const app = createApp(App)
app.config.globalProperties.$t = t
app.use(router)
await router.isReady()
app.mount('#app')
await nextTick()

// 等启动插画可用并绘制首帧后，再移除 HTML 启动层。
const boot = document.getElementById('boot')
const images = Array.from(document.querySelectorAll('#boot img, #app img'))
const decoded = await Promise.allSettled(images.map((image) => image.decode()))
if (native && decoded.some(result => result.status === 'rejected')) throw new Error('启动图片加载失败')
await document.fonts?.ready
requestAnimationFrame(() => {
  // 关键样式缺失或路由尚未绘制时，保留原生启动图和超时重试入口。
  if (native) {
    const screen = document.querySelector('#app .screen')
    const styled = getComputedStyle(document.documentElement).getPropertyValue('--surface')
    if (!styled || !screen?.offsetHeight || !screen.querySelector('main')) return
  }
  clearTimeout(window.bootTimeout)
  boot.remove()
  if (native) requestAnimationFrame(() => invoke('boot.ready'))
})
