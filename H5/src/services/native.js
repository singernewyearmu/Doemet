// 只有安装包的受信入口可以调用原生能力。浏览器沿用现有服务和权限处理。
const channel = globalThis.webkit?.messageHandlers?.doemet
export const native = Boolean(channel && globalThis.location?.protocol === 'doemet:' && location.host === 'app')
let sequence = 0

export async function invoke(action, payload = {}, signal) {
  if (!native) throw new Error('Native bridge unavailable')
  signal?.throwIfAborted()
  const id = String(++sequence)
  function cancel() {
    channel.postMessage({ id, action: 'cancel' }).catch(() => {})
  }
  signal?.addEventListener('abort', cancel, { once: true })
  try {
    const result = await channel.postMessage({ id, action, payload })
    signal?.throwIfAborted()
    if (result?.error) throw Object.assign(new Error(action), { code: result.error })
    return result
  } catch (error) {
    signal?.throwIfAborted()
    throw error
  } finally {
    signal?.removeEventListener('abort', cancel)
  }
}

export function nativeBlob(data, type) {
  if (Uint8Array.fromBase64) return new Blob([Uint8Array.fromBase64(data)], { type })
  const text = atob(data)
  const bytes = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i)
  return new Blob([bytes], { type })
}

export async function nativeRequest(path, options) {
  const { body, signal, binary } = options
  const payload = { path, method: options.method || (body === undefined ? 'GET' : 'POST') }
  if (body instanceof FormData) {
    const file = body.get('file')
    if (!file || file.size > 5242880) throw { status: 413 }
    const reader = new FileReader()
    payload.file = await new Promise((resolve, reject) => {
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
    })
    payload.mime = file.type
  } else if (body !== undefined) {
    payload.json = JSON.stringify(body)
  }
  const response = await invoke('api.request', payload, signal)
  if (response.status >= 400) {
    throw Object.assign(new Error('Request failed'), { status: response.status, code: response.code })
  }
  if (binary) return nativeBlob(response.file, response.mime)
  return response.data
}

export function installNative() {
  if (!native) return
  // 部分 WebKit 版本在自定义协议下只开放安全随机字节。
  if (!crypto.randomUUID) {
    crypto.randomUUID = () => {
      const bytes = crypto.getRandomValues(new Uint8Array(16))
      bytes[6] = (bytes[6] & 15) | 64
      bytes[8] = (bytes[8] & 63) | 128
      const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
      return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
    }
  }
  // 复用已有四处选图表单和上传校验，用户点击后才展示系统选择器。
  document.addEventListener('click', async event => {
    const input = event.target
    if (!input.matches('input[type="file"][accept*="image"]') || input.disabled) return
    event.preventDefault()
    try {
      const result = await invoke('photo.choose', { purpose: input.dataset.purpose || 'postcard' })
      if (!result.file || !input.isConnected) return
      const transfer = new DataTransfer()
      const type = result.mime || 'image/jpeg'
      const name = type === 'image/png' ? 'image.png' : 'image.jpg'
      transfer.items.add(new File([nativeBlob(result.file, type)], name, { type }))
      input.files = transfer.files
      input.dispatchEvent(new Event('change', { bubbles: true }))
    } catch {
      if (input.isConnected) input.dispatchEvent(new Event('cancel'))
    }
  }, true)
}
