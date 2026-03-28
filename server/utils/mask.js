/**
 * Mask phone number for safe logging: +91XXXXXX4567
 * @param {string} phone
 * @returns {string}
 */
function maskPhone(phone) {
  if (!phone || phone.length < 6) return '***'
  const str = String(phone)
  return str.slice(0, str.length - 6).replace(/\d/g, 'X') + str.slice(-4)
}

/**
 * Mask API token showing only first 4 and last 4 chars
 * @param {string} token
 * @returns {string}
 */
function maskToken(token) {
  if (!token || token.length < 10) return '***'
  return `${token.slice(0, 4)}...${token.slice(-4)}`
}

const SENSITIVE_KEY_PATTERN = /token|secret|password|key|accesstoken|authorization/i

/**
 * Recursively redact sensitive fields in an object
 * @param {any} obj
 * @returns {any}
 */
function maskSensitive(obj) {
  if (!obj || typeof obj !== 'object') return obj
  if (Array.isArray(obj)) return obj.map(maskSensitive)

  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => {
      if (SENSITIVE_KEY_PATTERN.test(k)) return [k, '[REDACTED]']
      if (v && typeof v === 'object') return [k, maskSensitive(v)]
      return [k, v]
    })
  )
}

module.exports = { maskPhone, maskToken, maskSensitive }
