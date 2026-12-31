import { ref, onDeactivated, onBeforeUnmount } from 'vue'
import { errorText } from './api.js'

// 每个页面独立管理请求，在离开和重试时取消上一次操作。
export function useTask() {
  const busy = ref(false)
  const problem = ref('')
  let controller

  function cancel() {
    controller?.abort()
    busy.value = false
  }
  async function run(callback) {
    if (busy.value) return
    controller = new AbortController()
    const signal = controller.signal
    busy.value = true
    problem.value = ''
    try {
      return await callback(signal)
    } catch (error) {
      if (!signal.aborted) problem.value = errorText(error)
    } finally {
      if (!signal.aborted) busy.value = false
    }
  }
  onBeforeUnmount(cancel)
  onDeactivated(cancel)
  return { busy, problem, run, cancel }
}
