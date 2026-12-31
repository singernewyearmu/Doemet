import assert from 'node:assert/strict'
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { crc32, deflateSync, inflateSync } from 'node:zlib'

const signature = Buffer.from('89504e470d0a1a0a', 'hex')
const end = Buffer.from('0000000049454e44ae426082', 'hex')
const description = Buffer.from('Description\0Doemet H5 resources v1: AES-256-GCM, zlib, doHM catalog, doHF files')
const catalogName = 'Doemet H5 catalog v1'
export const digest = data => createHash('sha256').update(data).digest('hex')

// 只在首次打包时生成本地密钥，Xcode 直接编译同一份被 Git 忽略的文件。
function loadPackageKey(createIfMissing) {
  const directory = new URL('../../iOS/Doemet/.web-build', import.meta.url)
  const file = new URL(directory.href + '/DoemetWebPackageKey.swift')
  if (createIfMissing) mkdirSync(directory, { recursive: true, mode: 0o700 })
  if (!lstatSync(directory).isDirectory()) throw new Error('打包密钥目录必须是普通目录')

  if (createIfMissing && !existsSync(file)) {
    const encoded = randomBytes(32).toString('base64')
    const source = 'let doemetWebPackageKeyBase64 = "' + encoded + '"\n'
    writeFileSync(file, source, { flag: 'wx', mode: 0o600 })
  }

  // 核验只读，禁止把符号链接或手改过的 Swift 源码当成密钥。
  if (!lstatSync(file).isFile()) throw new Error('打包密钥必须是普通文件')
  const source = readFileSync(file, 'utf8')
  const match = /^let doemetWebPackageKeyBase64 = "([A-Za-z0-9+/]{43}=)"\n$/.exec(source)
  if (!match) throw new Error('本地打包密钥格式错误，请重新生成')
  return Buffer.from(match[1], 'base64')
}

function seal(name, data, key) {
  const nonce = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, nonce)
  cipher.setAAD(Buffer.from(name))
  return Buffer.concat([nonce, cipher.update(data), cipher.final(), cipher.getAuthTag()])
}

function open(name, data, key) {
  assert.ok(data.length > 28, '加密数据不完整')
  const decipher = createDecipheriv('aes-256-gcm', key, data.subarray(0, 12))
  decipher.setAAD(Buffer.from(name))
  decipher.setAuthTag(data.subarray(-16))
  return Buffer.concat([decipher.update(data.subarray(12, -16)), decipher.final()])
}

// 保留原始预览图的像素，资源目录和各文件分别使用独立的 PNG 附加块。
function chunk(type, data) {
  const bytes = Buffer.alloc(data.length + 12)
  bytes.writeUInt32BE(data.length, 0)
  bytes.write(type, 4, 'ascii')
  data.copy(bytes, 8)
  bytes.writeUInt32BE(crc32(bytes.subarray(4, -4)), bytes.length - 4)
  return bytes
}

export function packResources(resources, version, previous) {
  const cover = resources.get('assets/launch-logo.png')
  assert.ok(cover.subarray(0, 8).equals(signature) && cover.subarray(-12).equals(end), '启动标志不是有效的 PNG')
  const key = loadPackageKey(true)
  const files = []
  const chunks = []
  for (const [name, data] of resources) {
    const hash = digest(data)
    files.push({ name, size: data.length, hash })
    // 相同文件沿用上次已经验证的密文，减少图片改动和重复压缩。
    const old = previous?.entries.get(name)
    if (old?.hash === hash) {
      chunks.push(old.chunk)
    } else {
      chunks.push(chunk('doHF', seal(name, deflateSync(data), key)))
    }
  }
  const catalog = Buffer.from(JSON.stringify({ version, files }))
  let header = previous?.header
  if (!previous?.catalog.equals(catalog)) header = chunk('doHM', seal(catalogName, catalog, key))
  return Buffer.concat([cover.subarray(0, -12), chunk('tEXt', description), header, ...chunks, end])
}

export function verifyResources(png, expected, version) {
  assert.ok(png.subarray(0, 8).equals(signature) && png.subarray(-12).equals(end), '资源包被截断')
  const key = loadPackageKey(false)
  let cursor = 8
  let header
  let catalog
  let files
  let previewEnd
  const entries = new Map()
  while (cursor < png.length - 12) {
    const size = png.readUInt32BE(cursor)
    const next = cursor + size + 12
    assert.ok(next <= png.length - 12, '资源块越界')
    const block = png.subarray(cursor, next)
    const type = block.toString('ascii', 4, 8)
    const data = block.subarray(8, -4)
    assert.equal(crc32(block.subarray(4, -4)), block.readUInt32BE(size + 8), 'PNG 校验失败')
    if (type === 'tEXt' && data.equals(description)) {
      previewEnd = cursor
    } else if (type === 'doHM') {
      assert.ok(previewEnd && !header && size <= 4 * 1024 * 1024, '资源目录无效')
      header = block
      catalog = open(catalogName, data, key)
      const index = JSON.parse(catalog)
      files = index.files
      if (expected) assert.equal(index.version, version, '资源版本不一致')
    } else if (type === 'doHF') {
      const file = files?.[entries.size]
      assert.ok(file && !entries.has(file.name) && file.size > 0 && file.size <= 64 * 1024 * 1024, '资源条目无效')
      const bytes = inflateSync(open(file.name, data, key), { maxOutputLength: file.size })
      assert.ok(bytes.length === file.size && digest(bytes) === file.hash, '资源校验失败 ' + file.name)
      if (expected) assert.ok(expected.get(file.name)?.equals(bytes), '与 dist 不一致 ' + file.name)
      if (file.name === 'assets/launch-logo.png') {
        assert.ok(Buffer.concat([png.subarray(0, previewEnd), end]).equals(bytes), '启动预览不一致')
      }
      entries.set(file.name, { hash: file.hash, chunk: block })
    } else {
      assert.ok(!previewEnd && type !== 'IEND', '资源包结构异常')
    }
    cursor = next
  }
  assert.ok(files && entries.size === files.length && entries.has('index.html'), '资源包不完整')
  if (expected) assert.equal(entries.size, expected.size, '资源数量不一致')
  return { catalog, header, entries }
}
