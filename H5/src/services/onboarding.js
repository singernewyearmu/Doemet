import { inject, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, user } from './api.js'

export async function loadProfileData(setup, signal) {
  const [config, saved] = await Promise.all([
    api('onboarding/config', { signal }),
    setup ? api('onboarding/me', { signal }) : {}
  ])
  return { config, saved }
}

export function useRegistration() {
  const router = useRouter()
  const updates = inject('pageUpdates')
  const registered = ref(false)

  // 账号已经创建。留在原表单等资料就绪，失败时只重试读取资料。
  async function enterSetup(signal) {
    registered.value = true
    const account = user.value
    const data = await loadProfileData(true, signal)
    if (signal.aborted || user.value !== account) return
    updates.profileSetup.value = { userId: account.id, ...data }
    await router.replace('/setup')
  }

  return { registered, enterSetup }
}
