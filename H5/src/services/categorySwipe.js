import { onBeforeUnmount, onDeactivated, watch } from 'vue'

export function useCategorySwipe({ tabs, keys, selected, select, panels, disabled }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let swipe
  let suppressClick = false

  // 点击和横滑都使用页面原有的切换逻辑，等路由确认选中项后再播放入场动画。
  watch(selected, (next, previous) => {
    finishSwipe()
    if (reducedMotion.matches || !tabs.value?.isConnected) return
    if (!keys.includes(next) || !keys.includes(previous)) return
    const sign = document.dir === 'rtl' ? -1 : 1
    const direction = Math.sign(keys.indexOf(next) - keys.indexOf(previous)) * sign
    const page = tabs.value.parentElement
    for (const element of page.querySelectorAll(panels)) {
      element.animate(
        [{ translate: direction * 18 + '% 0', opacity: 0.55 }, { translate: '0px 0', opacity: 1 }],
        { duration: 230, easing: 'cubic-bezier(.2,.7,.25,1)' }
      )
    }
  }, { flush: 'post' })

  function startSwipe(event) {
    if (!event.isPrimary) return finishSwipe()
    suppressClick = false
    if (event.button !== 0 || disabled?.() || !keys.includes(selected.value)) return
    if (event.target.closest('dialog, input, textarea, select, [contenteditable]')) return
    swipe = {
      id: event.pointerId, page: event.currentTarget, x: event.clientX, y: event.clientY,
      start: event.timeStamp, active: false, sign: document.dir === 'rtl' ? -1 : 1
    }
  }

  function moveSwipe(event) {
    if (!swipe || swipe.id !== event.pointerId) return
    const dx = event.clientX - swipe.x
    const dy = event.clientY - swipe.y
    if (!swipe.active) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 9) return
      // 先判定方向，再接管指针。纵向滚动中改变方向也不会误切分类。
      if (Math.abs(dx) < 1.5 * Math.abs(dy)) return finishSwipe()
      swipe.active = true
      suppressClick = true
      if (event.isTrusted) swipe.page.setPointerCapture(event.pointerId)
      swipe.page.classList.add('swiping')
      swipe.width = swipe.page.clientWidth
      swipe.buttons = tabs.value.querySelectorAll('[aria-pressed]')
      swipe.from = keys.indexOf(selected.value)
    }
    if (Math.abs(dy) > Math.max(26, Math.abs(dx))) return finishSwipe()
    const to = swipe.from - Math.sign(dx) * swipe.sign
    const button = swipe.buttons[to]
    const fraction = Math.min(1, Math.abs(dx) / swipe.width)
    let tabOffset = 0
    if (button) {
      const from = swipe.buttons[swipe.from]
      const offset = button.offsetLeft - from.offsetLeft + (button.offsetWidth - from.offsetWidth) / 2
      tabOffset = offset * fraction
    }
    swipe.page.style.setProperty('--tab-offset', tabOffset + 'px')
    swipe.page.style.setProperty('--card-offset', dx * (button ? 0.6 : 0.12) + 'px')
  }

  function finishSwipe(event) {
    const drag = swipe
    if (!drag || (event && event.pointerId !== drag.id)) return
    if (event?.type === 'lostpointercapture' && event.target !== drag.page) return
    swipe = null
    if (!drag.active) return
    if (drag.page.hasPointerCapture(drag.id)) drag.page.releasePointerCapture(drag.id)
    drag.page.classList.remove('swiping')
    drag.page.style.removeProperty('--tab-offset')
    drag.page.style.removeProperty('--card-offset')
    if (event?.type !== 'pointerup') return
    const dx = drag.x - event.clientX
    const distance = Math.abs(dx)
    if (distance < Math.abs(drag.y - event.clientY) * 1.25) return
    const flick = distance >= 32 && distance > (event.timeStamp - drag.start) * 0.45
    if (!flick && distance < drag.width * 0.19) return
    const next = keys[drag.from + Math.sign(dx) * drag.sign]
    if (next) select(next)
  }

  function guardClick(event) {
    if (!suppressClick || !event.detail) return
    event.preventDefault()
    event.stopPropagation()
    suppressClick = false
  }

  onDeactivated(finishSwipe)
  onBeforeUnmount(finishSwipe)
  return { startSwipe, moveSwipe, finishSwipe, guardClick }
}
