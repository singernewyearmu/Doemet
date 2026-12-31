import { ref } from 'vue'

const key = 'doemet.consent'
const version = 'preview-2026-12-18'

export function matchesAgreement(record) {
  return (
    record?.version === version && record.terms === true && record.privacy === true && Boolean(record.acceptedAt)
  )
}

function load() {
  try {
    return matchesAgreement(JSON.parse(localStorage.getItem(key)))
  } catch {
    return false
  }
}

export const consent = ref(load())
export const consentError = ref(false)

export function setConsent(accepted) {
  try {
    if (accepted) {
      const record = { version, terms: true, privacy: true, acceptedAt: new Date().toISOString() }
      localStorage.setItem(key, JSON.stringify(record))
    } else {
      localStorage.removeItem(key)
    }
    consent.value = accepted
    consentError.value = false
  } catch {
    consent.value = false
    consentError.value = true
  }
}
