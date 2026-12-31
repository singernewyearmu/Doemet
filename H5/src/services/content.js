import { native } from './native.js'
import { api, user } from './api.js'
export const carriers = { pigeon: 'Pigeon', bat: 'Bat', letter: 'Letter', whisper: 'Whisper', bottle: 'Bottle' }
export const papers = {
  classic: 'Classic',
  moonlit: 'Moonlit post',
  ocean: 'Ocean letter',
  winter: 'Snowy window'
}
const paperFiles = {
  classic: 'paper-classic.svg',
  moonlit: 'paper-moonlit-web.jpg',
  ocean: 'paper-ocean-web.jpg',
  winter: 'paper-snowy-window-web.jpg'
}
export function paperBackground(paper) {
  const file = paperFiles[paper] || paperFiles.classic
  return 'url(./art/03-letter-paper/' + file + ')'
}
export const zones = Intl.supportedValuesOf?.('timeZone') || [
  'Asia/Riyadh',
  'Asia/Dubai',
  'Asia/Shanghai',
  'Europe/London',
  'Africa/Cairo',
  'UTC'
]
export function caption(key) {
  return key.charAt(0).toUpperCase() + key.slice(1).replaceAll('_', ' ')
}
export function isPendingBottle(item) {
  return item?.status === 'pending' && !!user.value && item.userId === user.value.id
}
const segmenter = typeof Intl.Segmenter === 'function' && new Intl.Segmenter('und', { granularity: 'grapheme' })
export function lengthOf(value) {
  return Array.from(segmenter ? segmenter.segment(value) : value).length
}
// 网页直接选图时先缩放再检查服务端的 5 MB 上限。iOS 已由原生处理，不重复编码。
async function preparePhoto(file, purpose, signal) {
  const image = new Image()
  const url = URL.createObjectURL(file)
  try {
    image.src = url
    await image.decode()
  } catch {
    throw { code: 'INVALID_IMAGE' }
  } finally {
    URL.revokeObjectURL(url)
  }
  signal.throwIfAborted()
  const maxEdge = { avatar: 1024, cover: 1600, moment: 2048, postcard: 2048 }[purpose]
  const edge = Math.max(image.naturalWidth, image.naturalHeight)
  if (edge <= maxEdge && file.size <= 1024 * 1024) return file

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) throw { code: 'INVALID_IMAGE' }
  let scale = Math.min(maxEdge / edge, 1)
  try {
    // 保留透明通道。超出上传上限时继续缩小，每次都使用原图。
    while (scale * edge >= 256) {
      signal.throwIfAborted()
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      context.imageSmoothingQuality = 'high'
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise(resolve => canvas.toBlob(resolve, file.type, 0.91))
      if (!blob) throw { code: 'INVALID_IMAGE' }
      if (blob.size <= 5242880) {
        if (scale === 1 && file.size <= blob.size) return file
        return new File([blob], file.name, { type: blob.type })
      }
      scale *= 0.82
    }
    throw { status: 413 }
  } finally {
    canvas.width = canvas.height = 0
  }
}

export async function upload(file, signal, purpose = 'postcard') {
  signal.throwIfAborted()
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw { code: 'INVALID_IMAGE' }
  if (!native) file = await preparePhoto(file, purpose, signal)
  signal.throwIfAborted()
  if (file.size > 5242880) throw { status: 413 }
  const body = new FormData()
  body.append('file', file)
  return (await api('media/upload', { body, signal })).id
}
