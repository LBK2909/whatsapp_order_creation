/**
 * Normalize a phone number to E.164 format.
 * Handles Indian 10-digit numbers and numbers with country code.
 * @param {string} phone
 * @returns {string|null}
 */
function normalizePhone(phone) {
  if (!phone) return null
  const digits = String(phone).replace(/\D/g, '')

  if (digits.length === 10) return `+91${digits}`
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`
  if (digits.length === 13 && digits.startsWith('91')) return `+${digits.slice(1)}`
  if (digits.length > 10 && !digits.startsWith('0')) return `+${digits}`

  return null
}

/**
 * Check if a phone number is a valid E.164 or 10-digit Indian number
 * @param {string} phone
 * @returns {boolean}
 */
function isValidPhone(phone) {
  if (!phone) return false
  const digits = String(phone).replace(/\D/g, '')
  if (digits.length === 10 && /^[6-9]/.test(digits)) return true
  if (digits.length === 12 && digits.startsWith('91')) return true
  const e164Pattern = /^\+[1-9]\d{6,14}$/
  return e164Pattern.test(String(phone).trim())
}

module.exports = { normalizePhone, isValidPhone }
