import { nextTick, onBeforeUnmount, onMounted, provide, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { installGestures, dismissDialog } from './gestures.js'
import { user } from './api.js'
import { clearPhotos } from './photos.js'

// 静态预览只参与转场，实际返回复用导航栈中的页面。
const scrollAreas = '.page, .live-covers, .room-feed, .moment h1'
function capture(screen, reduced) {
  const offsets = Array.from(screen.querySelectorAll(scrollAreas), (node) => [node.scrollLeft, node.scrollTop])
  if (reduced) return { offsets }
  const copy = screen.cloneNode(true)
  // 快速点击启动箭头时，从载体的当前位置收拢，避免克隆层跳回初始位置。
  if (screen.classList.contains('screen-splash')) {
    const originals = screen.querySelectorAll('.constellation > *')
    const copies = copy.querySelectorAll('.constellation > *')
    originals.forEach((element, index) => {
      const style = getComputedStyle(element)
      const target = copies[index].style
      target.translate = style.translate
      target.rotate = style.rotate
      target.scale = style.scale
      target.opacity = style.opacity
    })
  }
  copy.inert = true
  copy.setAttribute('aria-hidden', 'true')
  copy.className = screen.className + ' nav-preview'
  copy.removeAttribute('style')
  for (const node of copy.querySelectorAll('dialog, video, audio, input[type="file"]')) node.remove()
  for (const input of copy.querySelectorAll('input[type="password"], input[autocomplete$="password"]')) {
    input.value = ''
    input.removeAttribute('value')
  }
  for (const node of copy.querySelectorAll('[id]')) node.removeAttribute('id')
  return { copy, offsets }
}

function restoreScroll(screen, offsets) {
  screen.querySelectorAll(scrollAreas).forEach((node, index) => {
    const pair = offsets[index]
    if (pair) node.scrollTo(pair[0], pair[1])
  })
}

export function useNavigation(screen) {
  const router = useRouter()
  const history = router.options.history
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const parents = []
  let position = history.state.position
  let layers
  let pendingBack
  let gestures

  // 每层详情只保留在当前返回链上，弹出即销毁。一级标签共用原来的缓存。
  function slotFor(route, index) {
    if (!route.meta.private) return 'root'
    return index + ':' + route.path
  }
  const activeSlot = ref(slotFor(router.currentRoute.value, position))
  const slots = shallowRef([])
  const returning = ref(false)
  const revision = ref(0)
  function updateSlots(to, next) {
    activeSlot.value = slotFor(to, next)
    const retained = new Set(['root'])
    for (const parent of parents) retained.add(parent.slot)
    retained.add(activeSlot.value)
    slots.value = [...retained]
  }
  updateSlots(router.currentRoute.value, position)
  provide('returning', returning)

  // 操作成功后只通知仍然挂在导航栈上的页面，不把信件、草稿和关系写进路由。
  const updates = {
    letter: shallowRef(), contact: shallowRef(), drafts: shallowRef(), room: shallowRef(), balance: shallowRef(),
    savedMomentIds: shallowRef(), changedMoment: shallowRef(), deletedMomentId: shallowRef(),
    profileSetup: shallowRef(), purchase: shallowRef()
  }
  provide('pageUpdates', updates)
  function invalidate() {
    clearPhotos()
    for (const parent of parents) parent.frame = null
    for (const change of Object.values(updates)) change.value = undefined
    slots.value = activeSlot.value === 'root' ? ['root'] : [activeSlot.value]
    revision.value++
  }
  provide('blockChanged', invalidate)
  watch(() => user.value?.id, (id, previous) => {
    if (!previous || previous === id) return
    parents.length = 0
    invalidate()
  })

  function reset() {
    clearTimeout(pendingBack)
    pendingBack = null
    if (!layers) return
    const { animations, preview } = layers
    layers = null
    for (const animation of animations) animation.cancel()
    preview?.remove()
    screen.value.inert = false
    screen.value.removeAttribute('data-layer')
    screen.value.parentElement.removeAttribute('data-motion')
  }

  // 推入与返回共用一条时间轴。0 表示子页完全打开，1 表示已回到父页。
  function display(frame, pushing) {
    const current = screen.value
    const preview = frame?.copy
    const front = pushing ? current : preview
    const under = pushing ? preview : current
    front.dataset.layer = 'front'
    if (under) under.dataset.layer = 'under'
    if (preview) {
      current.after(preview)
      restoreScroll(preview, frame.offsets)
    }
    layers = { front, under, preview, animations: [], progress: 0 }
  }

  function slide(start, end, duration, phase) {
    const { front, under, animations } = layers
    const sign = document.dir === 'rtl' ? -1 : 1
    const distance = under ? 100 : 24
    const foreground = (progress) => ({ transform: `translate3d(${sign * distance * progress}%,0,0)` })
    const background = (progress) => ({
      transform: `translate3d(${sign * 28 * (progress - 1)}%,0,0)`,
      opacity: 0.7 + 0.3 * progress
    })
    screen.value.parentElement.dataset.motion = phase
    for (const animation of animations) animation.cancel()
    animations.length = 0
    const easing = phase === 'drag' ? 'linear' : 'cubic-bezier(.22,.78,.2,1)'
    const options = { duration, fill: 'both', easing }
    const motion = front.animate([foreground(start), foreground(end)], options)
    animations.push(motion)
    if (under) animations.push(under.animate([background(start), background(end)], options))
    if (phase === 'drag') {
      for (const animation of animations) animation.pause()
      return
    }
    finishWith(motion)
  }

  // 在动画完成的同一轮清理两层，避免下一帧仍可测到旧底栏或表单。
  function finishWith(motion) {
    function complete() {
      if (layers?.animations[0] === motion) reset()
    }
    motion.finished.then(complete, complete)
  }

  function transition(direction, from, local = false) {
    let start = 0
    if (pendingBack && layers) {
      start = layers.progress
      if (!layers.under) start *= 0.24
    }
    reset()
    if (direction === 'switch') {
      if (!reduced.matches) screen.value.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 160 })
      return
    }
    const pushing = direction === 'push' || direction === 'welcome'
    const frame = capture(screen.value, reduced.matches)
    if (pushing) {
      // 仅限制较大的转场截图数量，深层返回仍保留原页面和滚动位置。
      parents.push({ path: from.path, position, local, frame, slot: activeSlot.value })
      if (parents.length > 6 && parents.at(-7).frame) parents.at(-7).frame.copy = null
    } else if (direction === 'pop') {
      const parent = parents.pop()
      if (parent?.frame) {
        nextTick(() => {
          if (screen.value) restoreScroll(screen.value, parent.frame.offsets)
        })
      }
    }
    if (!frame.copy) return
    // 首次进欢迎页先收拢启动插画，再展开相片。回访时直接衔接登录操作区。
    if (direction === 'welcome' || direction === 'login') {
      display(frame, true)
      // 转场中触摸已被禁用，辅助功能也需等到按钮实际可操作时再聚焦。
      layers.front.inert = true
      const duration = direction === 'welcome' ? 980 : 670
      screen.value.parentElement.dataset.motion = direction
      const reveal = layers.front.animate(
        [{ opacity: 0 }, { opacity: 0, offset: 0.1 }, { opacity: 1, offset: 0.42 }, { opacity: 1 }],
        { duration, fill: 'both' }
      )
      layers.animations.push(reveal)
      finishWith(reveal)
      return
    }
    display(frame, pushing)
    if (pushing) slide(1, 0, 360, 'push')
    else slide(start, 1, Math.max(130, 330 * (1 - start)), 'pop')
  }

  // 邮箱、登录和资料步骤没有额外路由，仍由各自的返回按钮决定业务行为。
  provide('moveStep', (direction) => transition(direction, router.currentRoute.value, true))
  const removeGuard = router.beforeEach((to) => {
    // 浏览器物理返回时，先交给最上层弹窗处理，保留业务自己的取消拦截。
    if (history.location !== to.fullPath || history.state.position >= position) return
    const dialog = document.activeElement?.closest('dialog[open]') || document.querySelector('dialog[open]')
    if (dialog) {
      dismissDialog(dialog)
      return false
    }
    // 表单的子步骤没有写入浏览器历史，返回只退一步。
    if (parents.at(-1)?.local) {
      screen.value.querySelector('[data-page-back]:enabled')?.click()
      return false
    }
  })
  const removeHook = router.afterEach((to, from, failure) => {
    if (failure || !screen.value) {
      if (pendingBack) reset()
      return
    }
    const next = history.state.position
    returning.value = next < position
    const forward = next > position
    const boundary =
      to.name === 'setup' || from.name === 'setup' || (to.name === 'login' && from.name !== 'email')
    if (['email', 'login', 'splash'].includes(from.name) && (to.meta.tab || to.name === 'setup')) {
      revision.value++
    }
    gestures?.cancel()
    if (to.path === from.path || (to.meta.tab && from.meta.tab)) {
      reset()
    } else if (from.name === 'splash' && to.name === 'welcome') {
      transition('welcome', from)
    } else if (to.name === 'login' && ['splash', 'guidelines'].includes(from.name)) {
      parents.length = 0
      transition('login', from)
    } else if (boundary || (to.meta.tab && !from.meta.private)) {
      parents.length = 0
      transition('switch')
    } else if (forward) {
      transition('push', from)
    } else if (from.name === 'host' && to.name === 'room') {
      transition('switch')
    } else if (next === position && from.name === 'write' && to.name === 'letter' && to.query.box === 'mine') {
      // 发送瓶子后用详情替换编辑器，保留来源页面及其返回手势。
      transition('switch')
    } else if (next === position && from.meta.private && to.meta.tab) {
      // 发布成功会替换当前项。更早的历史仍可通过系统返回访问。
      transition('switch')
    } else {
      // 可由系统返回一次跨过多层，也可能从直接打开的详情返回默认入口。
      while (parents.length) {
        const parent = parents.at(-1)
        if (!parent.local && parent.position === next && parent.path === to.path) break
        parents.pop()
      }
      transition('pop', from)
    }
    updateSlots(to, next)
    position = next
  })

  function beginBack() {
    const current = screen.value
    const button = current.querySelector('[data-page-back]:enabled')
    const parent = parents.at(-1)
    const welcome = router.currentRoute.value.name === 'welcome' && parent?.path === '/'
    if (layers || pendingBack || (!button && !welcome)) return
    return {
      move(progress) {
        if (reduced.matches) return
        if (!layers) {
          display(parent?.frame, true)
          // 手指直接控制线性动画进度。松手后按剩余距离继续或回弹。
          slide(0, 1, 1000, 'drag')
        }
        layers.progress = progress
        for (const animation of layers.animations) animation.currentTime = progress * 1000
      },
      finish(commit) {
        if (
          !commit ||
          (button && !button.matches('[data-page-back]:enabled')) ||
          document.querySelector('dialog[open]')
        ) {
          if (layers) slide(layers.progress, 0, 240, 'cancel')
          return
        }
        // 等路由确认才移走当前页面。守卫拒绝或没有历史记录时解除锁定。
        pendingBack = setTimeout(reset, 1000)
        if (button) button.click()
        else router.back()
      }
    }
  }

  onMounted(() => {
    gestures = installGestures(screen.value, beginBack)
    reduced.addEventListener('change', reset)
  })
  onBeforeUnmount(() => {
    gestures?.destroy()
    removeGuard()
    removeHook()
    reduced.removeEventListener('change', reset)
    reset()
    parents.length = 0
  })
  return { activeSlot, slots, revision, updates }
}
