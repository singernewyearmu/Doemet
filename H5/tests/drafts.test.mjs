import { test } from 'node:test'
import assert from 'node:assert/strict'
import { user } from '../src/services/api.js'
import {
  blank,
  queueDraft,
  loadDrafts,
  syncDrafts,
  deleteDraft,
  syncHiddenLetters
} from '../src/services/drafts.js'
import { lengthOf } from '../src/services/content.js'

test('旧版草稿按账号迁移，保留原请求编号。不同笔友与公开瓶的草稿互相独立', async (t) => {
  const store = {}
  globalThis.localStorage = Object.defineProperties(store, {
    getItem: { value: (key) => store[key] ?? null },
    setItem: { value: (key, value) => (store[key] = value) },
    removeItem: { value: (key) => delete store[key] }
  })
  const accounts = new Map()
  const hidden = []
  let connected = false
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    if (!connected) throw new Error('断网')
    const owner = user.value.id
    if (!accounts.has(owner)) accounts.set(owner, new Map())
    const records = accounts.get(owner)
    if (path.endsWith('letters/hidden')) {
      hidden.push(...JSON.parse(options.body).ids)
      return Response.json({ data: { hidden: true } })
    }
    if (options.method === 'PUT') {
      const item = JSON.parse(options.body)
      records.set(item.id, item)
      return Response.json({ data: { requestId: item.requestId } })
    }
    if (options.method === 'DELETE') {
      for (const [id, item] of records) {
        if (path.endsWith('/' + item.requestId)) records.delete(id)
      }
      return Response.json({ data: { removed: true } })
    }
    return Response.json({ data: [...records.values()] })
  })
  user.value = { id: 'first' }
  const legacy = { carrier: 'letter', recipientId: 'a', body: 'Private 👋', requestId: 'old' }
  localStorage.setItem('doemet.draft.first', JSON.stringify(legacy))
  await assert.rejects(syncDrafts(), /断网/)
  assert.ok(localStorage.getItem('doemet.draft.first'))
  connected = true
  assert.equal((await loadDrafts())[0].requestId, legacy.requestId)
  assert.equal(localStorage.getItem('doemet.draft.first'), null)
  const second = { ...blank('bat', 'b'), body: 'مرحبا' }
  const bottle = { ...blank('bottle', '', 'Books'), mediaId: 'photo' }
  assert.ok(queueDraft(second))
  assert.ok(queueDraft(bottle))
  assert.equal((await loadDrafts()).length, 3)
  assert.equal((await loadDrafts()).find((d) => d.carrier === 'bottle').body, '')
  user.value = { id: 'other' }
  assert.equal((await loadDrafts()).length, 0)
  user.value = { id: 'first' }
  assert.deepEqual(Object.keys(store), [])
  await deleteDraft(bottle.requestId)
  const next = { ...second, requestId: crypto.randomUUID(), body: 'تعديل' }
  queueDraft(next)
  await syncDrafts()
  assert.equal((await loadDrafts()).find((d) => d.id === next.id).previousId, second.requestId)
  localStorage.setItem('doemet.hidden.first.letter1', '1')
  localStorage.setItem('doemet.hidden.other.letter2', '1')
  await syncHiddenLetters(new AbortController().signal)
  assert.deepEqual(hidden, ['letter1'])
  assert.deepEqual(Object.keys(store), ['doemet.hidden.other.letter2'])
  assert.equal((await loadDrafts()).length, 2)
  assert.equal((await loadDrafts()).find((d) => d.recipientId === 'a').body, legacy.body)
})
test('阿拉伯语附标和多码点表情按字素计数', () => {
  assert.equal(lengthOf('بِ👨‍👩‍👧‍👦'), 2)
})
