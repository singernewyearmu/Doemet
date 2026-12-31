import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { crc32 } from 'node:zlib'
import { packResources, verifyResources } from '../scripts/ios-package.mjs'

const preview = readFileSync(new URL('../public/assets/launch-logo.png', import.meta.url))
const files = new Map([
  ['assets/launch-logo.png', preview],
  ['index.html', Buffer.from('<html>Doemet</html>')],
  ['assets/示例.js', Buffer.from('const title = "Doemet"')],
  ['web-manifest.json', Buffer.from('{}')]
])

test('同版本重复同步不改包，增删文件后只保留新清单中的资源', () => {
  const original = packResources(files, 'a')
  const previous = verifyResources(original, files, 'a')
  assert.ok(packResources(files, 'a', previous).equals(original))
  const next = new Map(files)
  next.delete('assets/示例.js')
  next.set('assets/new.css', Buffer.from('body { margin: 0 }'))
  const updated = packResources(next, 'b', previous)
  verifyResources(updated, next, 'b')
  assert.throws(() => verifyResources(updated, files, 'a'))
  assert.throws(() => verifyResources(updated, files, 'b'))
})

test('截断、目录篡改和密文损坏均不能通过校验', () => {
  const original = packResources(files, 'a')
  assert.throws(() => verifyResources(original.subarray(0, -1), files, 'a'))
  const { header, entries } = verifyResources(original, files, 'a')
  for (const block of [header, entries.get('index.html').chunk]) {
    const changed = Buffer.from(original)
    const start = block.byteOffset - original.byteOffset + 4
    const end = start + block.length - 8
    changed[end - 1] ^= 1
    // 重算外层校验，确认认证加密仍能拒绝受损数据。
    changed.writeUInt32BE(crc32(changed.subarray(start, end)), end)
    assert.throws(() => verifyResources(changed, files, 'a'))
  }
})
