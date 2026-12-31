// 通过原生取消事件关闭弹窗，提交中的确认框可阻止关闭。
export function dismissDialog(dialog) {
  if (dialog.requestClose) dialog.requestClose()
  else if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close()
}

function sheetDrag(dialog) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  return {
    move(progress) {
      if (reduced.matches) return
      dialog.classList.add('sheet-drag')
      dialog.style.translate = '0 ' + progress * 100 + '%'
      dialog.style.setProperty('--dimming', 1 - progress)
    },
    finish(commit) {
      dialog.classList.remove('sheet-drag')
      if (commit && dialog.open) dismissDialog(dialog)
      dialog.style.removeProperty('translate')
      dialog.style.removeProperty('--dimming')
    }
  }
}

export function installGestures(screen, beginBack) {
  let pointer
  const listeners = new AbortController()
  const options = { capture: true, signal: listeners.signal }
  // 两种事件的到达顺序因浏览器而异，必须用同一标准决定谁接管本次滑动。
  function isBackSwipe(dx, dy) {
    return dx >= 10 && dx >= 2 * Math.abs(dy)
  }

  function reserveBack(event) {
    const drag = pointer
    if (!drag || !event.cancelable) return
    if (event.touches.length !== 1) return finish()
    const touch = event.touches[0]
    const dx = (touch.clientX - drag.x) * drag.sign
    const dy = touch.clientY - drag.y
    if (drag.active || isBackSwipe(dx, dy)) event.preventDefault()
  }

  function down(event) {
    if (pointer && pointer.id !== event.pointerId) finish()
    if (pointer || event.button !== 0 || !event.isPrimary || event.defaultPrevented) return
    if (screen.parentElement.hasAttribute('data-motion')) return
    const target = event.target
    if (target.closest('input,textarea,select,[contenteditable],.paper-track,.live-covers')) return
    const sheet = target.closest('dialog[open]')
    let handler
    let length
    const sign = document.dir === 'rtl' ? -1 : 1
    if (sheet) {
      if (!target.closest('.sheet > header, .sheet > .row:first-child, .policy-dialog > header')) return
      if (target.closest('button,a') || sheet.querySelector('.page-header button:disabled')) return
      handler = sheetDrag(sheet)
      length = sheet.offsetHeight
    } else {
      if (!screen.contains(target) || document.querySelector('dialog[open]')) return
      const rect = screen.getBoundingClientRect()
      const edge = sign === 1 ? event.clientX - rect.left : rect.right - event.clientX
      if (edge < 0 || edge > 24) return
      handler = beginBack()
      if (!handler) return
      length = rect.width
      // WKWebView 在长列表上会先启动原生滚动并取消指针。仅边缘触摸需要临时参与判定。
      if (event.pointerType === 'touch') {
        screen.addEventListener('touchmove', reserveBack, { capture: true, passive: false })
      }
    }
    pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      handler,
      length,
      sign,
      sheet,
      owner: sheet || screen,
      active: false,
      progress: 0,
      distance: 0,
      velocity: 0,
      time: event.timeStamp
    }
  }

  function move(event) {
    const drag = pointer
    if (!drag || drag.id !== event.pointerId) return
    const dx = (event.clientX - drag.x) * drag.sign
    const dy = event.clientY - drag.y
    const distance = drag.sheet ? dy : dx
    if (!drag.active) {
      if (drag.sheet) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return
        if (dy < Math.abs(dx) * 1.2 || dy <= 0) return finish()
      } else if (!isBackSwipe(dx, dy)) {
        // 一旦开始纵向阅读，本次触摸不再切换成返回。保留轻微的起手抖动。
        if (dx <= -7 || Math.abs(dy) >= 6) finish()
        return
      }
      drag.active = true
      drag.owner.setPointerCapture(event.pointerId)
    } else if (!drag.sheet && Math.abs(dy) > Math.max(18, dx * 0.8)) {
      return finish()
    }
    if (event.cancelable) event.preventDefault()
    const elapsed = event.timeStamp - drag.time
    if (elapsed > 0) drag.velocity = (distance - drag.distance) / elapsed
    drag.time = event.timeStamp
    drag.distance = distance
    drag.progress = Math.min(1, Math.max(0, distance / drag.length))
    drag.handler.move(drag.progress)
  }
  function finish(event) {
    const drag = pointer
    if (!drag || (event?.pointerId != null && drag.id !== event.pointerId)) return
    // 触屏从子元素的隐式捕获切到页面捕获时，忽略子元素的释放事件。
    if (event?.type === 'lostpointercapture' && event.target !== drag.owner) return
    pointer = null
    screen.removeEventListener('touchmove', reserveBack, true)
    if (!drag.active) return
    if (drag.owner.hasPointerCapture(drag.id)) drag.owner.releasePointerCapture(drag.id)
    const speed = event?.timeStamp - drag.time < 90 ? drag.velocity : 0
    const far = drag.progress >= (drag.sheet ? 0.32 : 0.44)
    const flick = drag.distance > 36 && speed > 0.55
    const commit = event?.type === 'pointerup' && speed > -0.45 && (far || flick)
    drag.handler.finish(commit)
  }
  document.addEventListener('pointerdown', down, options)
  document.addEventListener('pointermove', move, options)
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'visibilitychange']) {
    document.addEventListener(event, finish, options)
  }
  window.addEventListener('blur', finish, { signal: listeners.signal })
  window.addEventListener('pagehide', finish, { signal: listeners.signal })
  return {
    cancel: finish,
    destroy() {
      finish()
      listeners.abort()
    }
  }
}
