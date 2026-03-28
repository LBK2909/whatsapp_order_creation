const logger = require('./logger')

/**
 * Retry an async function with exponential backoff and jitter.
 *
 * @param {Function} fn - Async function to retry
 * @param {Object} options
 * @param {number} options.maxRetries - Max retry attempts (default: 3)
 * @param {number} options.baseDelayMs - Base delay in ms (default: 500)
 * @param {number} options.maxDelayMs - Max delay cap in ms (default: 5000)
 * @param {number[]} options.retryOn - HTTP status codes to retry on (default: [500,502,503,504])
 * @param {string} options.label - Label for logging (default: 'operation')
 * @returns {Promise<any>}
 */
async function retryWithBackoff(fn, options = {}) {
  const {
    maxRetries = 3,
    baseDelayMs = 500,
    maxDelayMs = 5000,
    retryOn = [500, 502, 503, 504],
    label = 'operation'
  } = options

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      const statusCode = error?.response?.status ?? error?.statusCode
      const shouldRetry = attempt < maxRetries && retryOn.includes(statusCode)

      if (!shouldRetry) throw error

      const jitter = Math.random() * 500
      const delay = Math.min(baseDelayMs * Math.pow(2, attempt - 1) + jitter, maxDelayMs)

      logger.warn(`Retry attempt ${attempt}/${maxRetries} for ${label}`, {
        delay: Math.round(delay),
        statusCode,
        error: error.message
      })

      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
}

module.exports = { retryWithBackoff }
