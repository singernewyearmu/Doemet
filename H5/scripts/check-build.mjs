import { readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { strict as assert } from 'node:assert'

import { createHash } from 'node:crypto'
const directory = resolve('dist')
const output = readdirSync(resolve(directory, 'assets'))
const assets = readdirSync('public/assets')
const manifest = JSON.parse(readFileSync('public/art/manifest.json', 'utf8'))
for (const item of manifest.assets) {
  const data = readFileSync(resolve(directory, 'art', item.file))
  assert.equal(createHash('sha256').update(data).digest('hex'), item.sha256, '交接素材不一致 ' + item.file)
}
console.log('已校验交接包资源哈希', manifest.assets.length)
const entry = readFileSync(resolve(directory, 'index.html'), 'utf8')

for (const asset of assets) {
  assert.ok(output.includes(asset), '资源缺失或大小写不一致 ' + asset)
  assert.ok(statSync(resolve(directory, 'assets', asset)).size > 0, '资源为空 ' + asset)
}
for (const [, ref] of entry.matchAll(/(?:href|src)="(\.[^"]+)"/g)) {
  if (ref !== './') assert.ok(statSync(resolve(directory, ref)).isFile(), '入口资源无效 ' + ref)
}
assert.ok(output.some((name) => name.endsWith('.js')))
assert.ok(output.some((name) => name.endsWith('.css')))
assert.ok(!output.some((name) => name.endsWith('.map')), '发布产物不应包含源码映射')
const files = [
  'index.html',
  ...output.filter((name) => /\.(css|js)$/.test(name)).map((name) => 'assets/' + name)
]
for (const file of files) {
  const content = readFileSync(resolve(directory, file), 'utf8')
  if (file.endsWith('.js')) {
    assert.ok(!/\bconsole\s*\.\s*\w+\s*\(|\bdebugger\s*[;}]/.test(content), '发布脚本包含调试输出 ' + file)
  }
  const forbidden =
    /(?:localhost|127\.0\.0\.1|www\.figma\.com|\/Users\/|ADMIN_PASSWORD|APP_KEY|DB_PASSWORD|X-App-Key|https?:\/\/fonts\.)/i
  const internalLabels =
    /\b(?:sample|demo|fixture|test data|test profile|personal testing)\b|عيّنة|تجريبي|\/tests\/layout-data/i
  assert.ok(!internalLabels.test(content), '构建产物包含内部数据标识 ' + file)
  assert.ok(!forbidden.test(content), '构建产物包含开发地址、远程设计资源或私有配置 ' + file)
  assert.ok(!/(?:src|href)="\/assets\//.test(content), '资源路径无法本地加载 ' + file)
}
console.log('已检查 HTML、JS、CSS 和 ' + assets.length + ' 个本地素材。')
