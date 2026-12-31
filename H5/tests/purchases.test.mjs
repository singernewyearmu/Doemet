import assert from 'node:assert/strict'
import { test } from 'node:test'
import { effectScope, nextTick, shallowRef } from 'vue'

globalThis.location = { protocol: 'doemet:', host: 'app' }
globalThis.document = new EventTarget()
const calls = []
let result
globalThis.webkit = {
  messageHandlers: {
    doemet: {
      async postMessage(message) {
        calls.push(message)
        if (message.action === 'cancel') return {}
        return result
      }
    }
  }
}

const { user } = await import('../src/services/api.js')
const { usePurchases } = await import('../src/services/purchases.js')
const paid = {
  status: 'credited', userId: 'first', balance: 155,
  entry: { id: 'once', type: 'apple_purchase', amount: '135.00' }
}
const updates = { purchase: shallowRef(), balance: shallowRef(20) }
const notices = []
const scope = effectScope()
const { purchasing, purchase } = scope.run(() => usePurchases(text => notices.push(text), updates))
const settle = () => new Promise(resolve => setImmediate(resolve))

test('点击直接按商品编号提交一笔，不批量查价，不乐观加钻', async () => {
  result = { status: 'idle' }
  user.value = { id: 'first' }
  await settle()
  assert.deepEqual(calls.map(c => c.action), ['store.resume'])
  assert.equal(notices.length, 0)
  let complete
  result = new Promise(resolve => { complete = resolve })
  const sku = 'bariesdvgiixbcao'
  const active = purchase(sku)
  await purchase('wyczjjijnenmllli')
  assert.equal(purchasing.value, sku)
  assert.equal(calls.length, 2)
  assert.equal(calls[1].action, 'store.purchase')
  assert.deepEqual(calls[1].payload, { productId: sku, userId: 'first' })
  assert.equal(updates.balance.value, 20)
  complete(paid)
  await active
  assert.equal(updates.balance.value, 155)
  assert.equal(updates.purchase.value.id, 'once')
  assert.equal(purchasing.value, '')
  assert.match(notices.pop(), /Diamonds added/)
})

test('取消、延迟、失败、受限及待验单只提示，补单采用服务端余额', async () => {
  const messages = new Set()
  for (const status of ['cancelled', 'processing', 'failed', 'deferred', 'restricted', 'unavailable', 'pending']) {
    result = { status, balance: 9999 }
    await purchase('wyczjjijnenmllli')
    messages.add(notices.pop())
    assert.equal(updates.balance.value, 155)
    assert.equal(purchasing.value, '')
  }
  assert.equal(messages.size, 7)
  result = paid
  document.dispatchEvent(new Event('doemet:payment'))
  await settle()
  assert.equal(calls.at(-1).action, 'store.resume')
  assert.equal(updates.balance.value, 155)
  assert.equal(updates.purchase.value.id, 'once')
})

test('沙盒与正式订单显示相同的到账提示，迟到的沙盒流水不加入正式账本', async () => {
  result = {
    ...paid, sandbox: true, currency: 'SANDBOX', balance: 135,
    entry: { ...paid.entry, currency: 'SANDBOX', id: 'sandbox-order' }
  }
  await purchase('bariesdvgiixbcao')
  assert.equal(updates.balance.value, 135)
  assert.equal(updates.purchase.value.id, 'sandbox-order')
  assert.equal(notices.pop(), 'Purchase complete. Diamonds added.')
  const previous = result
  result = { ...paid, currency: 'COIN', entry: { ...paid.entry, currency: 'COIN' } }
  await purchase('bariesdvgiixbcao')
  assert.equal(notices.pop(), 'Purchase complete. Diamonds added.')
  result = { ...previous, currency: 'COIN', balance: 155 }
  await purchase('bariesdvgiixbcao')
  assert.equal(updates.balance.value, 155)
  assert.equal(updates.purchase.value.id, 'once')
})

test('换账号后不接收上一个账号的余额或提示，离开时释放监听', async () => {
  let complete
  result = new Promise(resolve => { complete = resolve })
  const active = purchase('bariesdvgiixbcao')
  const count = notices.length
  result = { status: 'idle' }
  user.value = { id: 'next' }
  await nextTick()
  complete({ ...paid, balance: 500 })
  await active
  assert.equal(notices.length, count)
  assert.equal(updates.balance.value, 155)
  assert.equal(purchasing.value, '')
  scope.stop()
  const length = calls.length
  document.dispatchEvent(new Event('doemet:payment'))
  assert.equal(calls.length, length)
})
