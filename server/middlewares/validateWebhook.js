const crypto = require('crypto')
const config = require('../config')
const logger = require('../utils/logger')

/**
 * Middleware: verify X-Hub-Signature-256 from Meta webhook POST requests.
 * Requires raw request body — must use express.raw() for this route.
 */
function validateWebhook(req, res, next) {
  try {
    const signature = req.headers['x-hub-signature-256']
    if (!signature) {
      logger.warn('Webhook missing signature header')
      return res.status(403).json({ success: false, message: 'Missing signature' })
    }

    const rawBody = req.body
    if (!rawBody) {
      logger.warn('Webhook missing raw body')
      return res.status(400).json({ success: false, message: 'Missing body' })
    }

    const expectedSig = 'sha256=' + crypto
      .createHmac('sha256', config.whatsapp.appSecret)
      .update(rawBody)
      .digest('hex')

    const isValid = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSig)
    )

    if (!isValid) {
      logger.warn('Webhook signature mismatch')
      return res.status(403).json({ success: false, message: 'Invalid signature' })
    }

    // Parse JSON body after verification
    req.body = JSON.parse(rawBody.toString())
    next()
  } catch (error) {
    logger.error('validateWebhook error', { error: error.message })
    return res.status(400).json({ success: false, message: 'Signature verification failed' })
  }
}

module.exports = validateWebhook
