import { test } from 'node:test'
import assert from 'node:assert/strict'
import { installGestures, dismissDialog } from '../src/services/gestures.js'

// 使用可控的触摸时间和坐标，便于稳定覆盖快滑、反向拖回及系统中断。
function gesturePage(t, dir = 'ltr') {
  globalThis.window = new EventTarget()
  globalThis.document = new EventTarget()
  const screen = document
  screen.dir = dir
  screen.parentElement = { hasAttribute: () => false }
  screen.getBoundingClientRect = () => ({ left: 75, right: 450, width: 375 })
  screen.contains = () => true
  screen.querySelector = () => null
  screen.closest = () => null
  screen.setPointerCapture = (id) => {
    screen.captured = id
  }
  screen.hasPointerCapture = (id) => screen.captured === id
  screen.releasePointerCapture = () => {
    screen.captured = null
  }
  const results = []
  const gestures = installGestures(screen, () => ({
    move(progress) {
      results.push(progress)
    },
    finish(commit) {
      results.push(commit)
    }
  }))
  t.after(() => {
    gestures.destroy()
    delete globalThis.window
    delete globalThis.document
  })
  function send(type, x, time, y = 300) {
    const event = new Event(type, { cancelable: true })
    Object.defineProperty(event, 'timeStamp', { value: time })
    Object.assign(event, { pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0, clientX: x, clientY: y })
    screen.dispatchEvent(event)
    return event.defaultPrevented
  }
  function touch(x, y) {
    const event = new Event('touchmove', { cancelable: true })
    event.touches = [{ clientX: x, clientY: y }]
    screen.dispatchEvent(event)
    return event.defaultPrevented
  }
  return { screen, send, touch, results }
}

test('长列表边缘只拦截明确的横滑，滚动起手后改向也不能返回', (t) => {
  const { screen, send, touch, results } = gesturePage(t)
  send('pointerdown', 81, 0)
  assert.equal(touch(89, 304), false)
  assert.equal(send('pointermove', 89, 10, 304), false)
  assert.equal(touch(96, 311), false)
  assert.equal(send('pointermove', 96, 22, 311), false)
  assert.equal(touch(334, 315), false)
  send('pointermove', 334, 110, 315)
  send('pointerup', 334, 115, 315)
  assert.deepEqual(results, [])
  assert.equal(screen.hasPointerCapture(1), false)

  send('pointerdown', 81, 200)
  assert.equal(touch(109, 305), true)
  send('pointermove', 306, 450, 321)
  send('pointerup', 306, 460, 321)
  assert.deepEqual(results, [0.6, true])
  assert.equal(touch(306, 321), false)
})

test('边缘短暂横移后转为上下滑动，立即回弹并释放捕获', (t) => {
  const { send, touch, screen, results } = gesturePage(t)
  send('pointerdown', 81, 0)
  send('pointermove', 96, 15, 302)
  assert.equal(screen.hasPointerCapture(1), true)
  assert.equal(send('pointermove', 111, 30, 245), false)
  assert.equal(screen.hasPointerCapture(1), false)
  assert.equal(touch(221, 160), false)
  send('pointerup', 281, 120, 156)
  assert.deepEqual(results, [0.04, false])
})

test('边缘以外、信纸和 Live 轮播区域保留自身手势', (t) => {
  const { screen, send, touch, results } = gesturePage(t)
  for (const area of ['', '.paper-track', '.live-covers']) {
    screen.closest = (selector) => (area && selector.includes(area) ? screen : null)
    send('pointerdown', area ? 81 : 105, 0)
    assert.equal(touch(281, 309), false)
    send('pointermove', 281, 140, 309)
    send('pointerup', 281, 145, 309)
  }
  assert.deepEqual(results, [])
})

test('短拖复位，快滑完成，反向拖回取消', (t) => {
  const { send, results } = gesturePage(t)
  send('pointerdown', 81, 0)
  send('pointermove', 156, 250)
  send('pointerup', 156, 260)
  send('pointerdown', 81, 300)
  send('pointermove', 156, 355)
  send('pointerup', 156, 360)
  send('pointerdown', 81, 400)
  send('pointermove', 381, 800)
  send('pointermove', 306, 845)
  send('pointerup', 306, 850)
  assert.deepEqual(results, [0.2, false, 0.2, true, 0.8, 0.6, false])
})

test('纵向滚动、非边缘触摸、反方向、编辑框内拖动均不接管', (t) => {
  const { screen, send, results } = gesturePage(t)
  send('pointerdown', 81, 0)
  send('pointermove', 96, 50, 425)
  send('pointerdown', 131, 100)
  send('pointermove', 431, 220)
  send('pointerup', 431, 240)
  send('pointerdown', 98, 300)
  send('pointermove', 77, 360)
  screen.closest = (selector) => (selector.includes('input') ? screen : null)
  send('pointerdown', 82, 400)
  send('pointermove', 329, 500)
  send('pointerup', 329, 501)
  assert.deepEqual(results, [])
})

test('阿拉伯语仅右缘左滑生效，系统取消或丢失捕获后不返回', (t) => {
  const { screen, send, results } = gesturePage(t, 'rtl')
  send('pointerdown', 80, 0)
  send('pointermove', 320, 100)
  for (const type of ['pointercancel', 'lostpointercapture', 'pointerup']) {
    send('pointerdown', 440, 300)
    send('pointermove', 215, 500)
    send(type, 215, 550)
    send('pointerup', 215, 580)
    assert.equal(screen.captured, null)
  }
  assert.deepEqual(results, [0.6, false, 0.6, false, 0.6, true])
})

test('旧版浏览器的弹窗回退保留操作进行中的取消拦截', () => {
  const dialog = new EventTarget()
  let closed = false
  dialog.close = () => {
    closed = true
  }
  dialog.addEventListener('cancel', (event) => event.preventDefault(), { once: true })
  dismissDialog(dialog)
  assert.equal(closed, false)
  dismissDialog(dialog)
  assert.equal(closed, true)
})
