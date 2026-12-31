import { test } from 'node:test'
import assert from 'node:assert/strict'
import { user } from '../src/services/api.js'
import { clearPhotos, loadPhoto } from '../src/services/photos.js'

const photo = () => new Response(new Blob(['photo'], { type: 'image/webp' }))

test('重复头像合并，单个视图离开不影响其余视图，大小图和账号分开', async t => {
  clearPhotos()
  const urls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    urls.push(url)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(options.signal.aborted, false)
    return photo()
  })
  user.value = { id: 'river' }
  const a = new AbortController()
  const b = new AbortController()
  const first = loadPhoto('same', 'thumb', a.signal)
  const second = loadPhoto('same', 'thumb', b.signal)
  a.abort()
  await assert.rejects(first, { name: 'AbortError' })
  const image = await second
  assert.equal(await loadPhoto('same', 'thumb', b.signal), image)
  assert.equal(urls.length, 1)
  await loadPhoto('same', '', b.signal)
  assert.deepEqual(urls, ['./api/v2/media/same/content?size=thumb', './api/v2/media/same/content'])
  user.value = { id: 'june' }
  await loadPhoto('same', 'thumb', b.signal)
  clearPhotos()
  await loadPhoto('same', 'thumb', b.signal)
  assert.equal(urls.length, 4)
})

test('并发图片最多四个，等待中的请求取消后不再发送', async t => {
  clearPhotos()
  let count = 0
  let active = 0
  let peak = 0
  t.mock.method(globalThis, 'fetch', async () => {
    count++
    active++
    peak = Math.max(peak, active)
    await new Promise(resolve => setImmediate(resolve))
    active--
    return photo()
  })
  const controllers = Array.from({ length: 10 }, () => new AbortController())
  const jobs = controllers.map((controller, i) => loadPhoto('test' + i, 'card', controller.signal))
  controllers[7].abort()
  const results = await Promise.allSettled(jobs)
  assert.equal(peak, 4)
  assert.equal(count, 9)
  assert.equal(results[7].reason.name, 'AbortError')
  assert.equal(results.filter(item => item.status === 'fulfilled').length, 9)
})

test('网络异常只自动重试一次，无法访问的图片不重试也不缓存', async t => {
  clearPhotos()
  let count = 0
  t.mock.method(globalThis, 'fetch', async () => {
    count++
    if (count === 1) throw new TypeError('连接断开')
    if (count === 2) return photo()
    return Response.json({ error: { code: 'NOT_FOUND' } }, { status: 404 })
  })
  const { signal } = new AbortController()
  await loadPhoto('retry', 'thumb', signal)
  assert.equal(count, 2)
  await assert.rejects(loadPhoto('denied', 'thumb', signal), { status: 404 })
  assert.equal(count, 3)
  await assert.rejects(loadPhoto('denied', 'thumb', signal), { status: 404 })
  assert.equal(count, 4)
})
