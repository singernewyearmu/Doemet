import { ref, watch } from 'vue'
import arabic from './ar.json'

// 按系统偏好顺序匹配应用支持的语言，忽略地区和书写系统后缀。
export function preferredLanguage(device) {
  const choices = device.languages?.length ? device.languages : [device.language]
  for (const locale of choices) {
    const code = locale?.split(/[-_]/)[0].toLowerCase()
    if (code === 'ar' || code === 'en') return code
  }
  return 'en'
}

const languageKey = 'doemet.appLanguage'
function savedLanguage() {
  try {
    const value = localStorage.getItem(languageKey)
    if (value === 'ar' || value === 'en') return value
  } catch {
    // 受限的 WebView 可能禁止读取本机偏好，仍可跟随系统启动。
  }
  return null
}

let selectedLanguage = savedLanguage()
export const lang = ref(selectedLanguage ?? preferredLanguage(navigator))

export function setAppLanguage(value) {
  if (value !== 'ar' && value !== 'en') return false
  try {
    localStorage.setItem(languageKey, value)
  } catch {
    return false
  }
  selectedLanguage = value
  lang.value = value
  return true
}

watch(
  lang,
  (value) => {
    document.documentElement.lang = value
    document.documentElement.dir = value === 'ar' ? 'rtl' : 'ltr'
  },
  { immediate: true, flush: 'sync' }
)

// 有些 WebView 回到前台才更新首选语言，不重载页面以免丢失正在编辑的内容。
export function followDeviceLanguage() {
  function sync() {
    if (!selectedLanguage) lang.value = preferredLanguage(navigator)
  }
  window.addEventListener('languagechange', sync)
  window.addEventListener('pageshow', sync)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sync()
  })
}

export function t(key) {
  if (!key || lang.value !== 'ar') return key
  if (typeof key !== 'string') return key
  if (Object.hasOwn(arabic, key)) return arabic[key]
  const capitalized = key[0].toUpperCase() + key.slice(1)
  return Object.hasOwn(arabic, capitalized) ? arabic[capitalized] : key
}
export function dateTime(value, zone) {
  if (!value) return ''
  return new Intl.DateTimeFormat(lang.value, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: zone || 'UTC',
    timeZoneName: 'shortOffset'
  }).format(new Date(value))
}

// 列表和详情随服务端轮询更新。手机时钟偏差不改变投递进度。
export function journeyTime(item) {
  const now = item.serverNow ? Date.parse(item.serverNow) : Date.now()
  const minutes = Math.ceil((Date.parse(item.arrivalAt) - now) / 60000)
  if (!Number.isFinite(minutes) || minutes < 1) return ''
  const hours = Math.floor(minutes / 60)
  const parts = []
  if (lang.value === 'ar') {
    if (hours) parts.push(new Intl.NumberFormat('ar', { style: 'unit', unit: 'hour', unitDisplay: 'long' }).format(hours))
    if (minutes % 60) parts.push(new Intl.NumberFormat('ar', { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(minutes % 60))
    return parts.join(' و')
  }
  if (hours) parts.push(hours + 'h')
  if (minutes % 60) parts.push(minutes % 60 + 'm')
  return parts.join(' ')
}
