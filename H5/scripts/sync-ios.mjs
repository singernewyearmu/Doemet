import assert from 'node:assert/strict'
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { digest, packResources, verifyResources } from './ios-package.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = resolve(root, 'dist')
const app = resolve(root, '../iOS/Doemet')
const folder = 'SnowCrystalSymmetry'
const filename = folder + '.png'
const target = resolve(app, folder, filename)
const checkOnly = process.argv[2] === '--check'
const files = {}
const resources = new Map()
const names = new Set()

function collect(prefix) {
  const directory = resolve(dist, prefix)
  assert.ok(!lstatSync(directory).isSymbolicLink(), '不能同步符号链接')
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    const path = prefix + item.name
    if (item.name.startsWith('.') || item.name.includes('\\') || names.has(path.toLowerCase())) {
      throw new Error('非法文件或大小写冲突 ' + path)
    }
    names.add(path.toLowerCase())
    if (item.isDirectory()) {
      collect(path + '/')
      continue
    }
    if (!item.isFile()) throw new Error('不能同步特殊文件或符号链接 ' + path)
    if (path === 'web-manifest.json') continue
    if (!/\.(html|js|css|avif|png|jpe?g|svg|webp|json|txt|woff2?|ttf|otf|m4a|mp3|mp4|mov)$/.test(path)) {
      throw new Error('未声明的资源类型 ' + path)
    }
    const bytes = readFileSync(resolve(dist, path))
    if (!bytes.length || bytes.length > 64 * 1024 * 1024) throw new Error('资源大小异常 ' + path)
    files[path] = digest(bytes)
    resources.set(path, bytes)
  }
}

collect('')
const version = digest(JSON.stringify(files))
const manifest = Buffer.from(JSON.stringify({ version, files }))
const manifestPath = resolve(dist, 'web-manifest.json')
resources.set('web-manifest.json', manifest)

if (checkOnly) {
  assert.ok(readFileSync(manifestPath).equals(manifest), 'dist 清单已过期')
  const png = readFileSync(target)
  verifyResources(png, resources, version)
  if (process.argv[3]) {
    const bundle = resolve(process.argv[3])
    assert.ok(!existsSync(resolve(bundle, 'Web')), '安装包中仍有旧的 Web 文件夹')
    assert.ok(readFileSync(resolve(bundle, folder, filename)).equals(png), '安装包资源与工程不一致')
  }
} else {
  writeFileSync(manifestPath, manifest)
  mkdirSync(resolve(app, folder), { recursive: true })
  assert.ok(!lstatSync(resolve(app, folder)).isSymbolicLink(), 'iOS 资源目录不能是符号链接')
  let previous
  let current
  if (existsSync(target)) {
    assert.ok(lstatSync(target).isFile(), '资源包必须是普通文件')
    try {
      current = readFileSync(target)
      previous = verifyResources(current)
    } catch {
      console.warn('已有资源包校验失败，将从 dist 完整重建')
    }
  }
  const png = packResources(resources, version, previous)
  // 临时文件放到资源目录之外，验证通过才原子替换，避免 Xcode 复制到半成品。
  const stage = resolve(app, '.web-' + process.pid + '.tmp')
  writeFileSync(stage, png, { flag: 'wx' })
  try {
    verifyResources(readFileSync(stage), resources, version)
    if (!current?.equals(png)) renameSync(stage, target)
  } finally {
    rmSync(stage, { force: true })
  }
}
console.log(checkOnly ? 'iOS 资源核验通过' : '已同步到 iOS', folder, resources.size, '个文件，版本', version)
