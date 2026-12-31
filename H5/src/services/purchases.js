import { onScopeDispose, ref, watch } from 'vue'
import { user } from './api.js'
import { invoke, native } from './native.js'

const messages = {
  credited: 'Purchase complete. Diamonds added.',
  cancelled: 'Purchase cancelled.',
  deferred: 'Your purchase is awaiting approval.',
  processing: 'Apple is processing your purchase.',
  pending: 'Payment received. We’ll keep checking for your diamonds.',
  unavailable: 'Apple couldn’t complete this purchase. Please try again later.',
  restricted: 'In-app purchases are restricted on this device.',
  failed: 'Purchase failed. Please try again.'
}

// 支付可能跨页面或等待家长批准，跟随登录账号处理结果。
export function usePurchases(showToast, updates) {
  const purchasing = ref('')
  let retry
  let owner
  let resuming = false

  async function run(productId = '') {
    if (purchasing.value || !owner || owner.signal.aborted) return
    if (!native) {
      if (productId) showToast('Open Doemet on your iPhone to buy diamonds.')
      return
    }
    const { signal } = owner
    const userId = user.value.id
    if (productId) purchasing.value = productId
    else {
      if (resuming || document.hidden) return
      resuming = true
    }
    try {
      const result = productId
        ? await invoke('store.purchase', { productId, userId }, signal)
        : await invoke('store.resume', { userId }, signal)
      if (signal.aborted || user.value?.id !== userId || result.status === 'idle') return
      if (result.status === 'credited') {
        if (result.userId !== userId || !result.entry?.id || !Number.isFinite(result.balance)) {
          showToast(messages.pending)
          return
        }
        updates.balance.value = result.balance
        if (!result.currency || result.entry.currency === result.currency) {
          updates.purchase.value = result.entry
        }
      }
      if (productId || !['pending', 'processing', 'deferred'].includes(result.status)) {
        showToast(messages[result.status] || messages.failed)
      }
      if (['deferred', 'processing', 'pending'].includes(result.status) || result.more) {
        clearTimeout(retry)
        retry = setTimeout(resume, result.more ? 500 : 30000)
      }
    } catch {
      if (productId && !signal.aborted) showToast(messages.failed)
    } finally {
      if (!signal.aborted) {
        if (productId) purchasing.value = ''
        else resuming = false
      }
    }
  }

  // 仅交付支付队列中的未完成交易，不向苹果请求商品列表。
  function resume() {
    if (native) void run()
  }
  function reset() {
    clearTimeout(retry)
    owner?.abort()
    purchasing.value = ''
    resuming = false
  }
  watch(() => user.value?.id, id => {
    reset()
    if (!id) return
    owner = new AbortController()
    resume()
  }, { immediate: true })
  if (native) {
    document.addEventListener('visibilitychange', resume)
    document.addEventListener('doemet:payment', resume)
  }
  onScopeDispose(() => {
    reset()
    if (native) {
      document.removeEventListener('visibilitychange', resume)
      document.removeEventListener('doemet:payment', resume)
    }
  })
  return { purchasing, purchase: run }
}
