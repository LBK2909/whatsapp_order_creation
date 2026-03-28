const { getMessageQueue } = require('../../queues/messageQueue')
const { validateWebhookPayload } = require('./webhook.validator')
const Tenant = require('../tenant/tenant.schema')
const logger = require('../../utils/logger')

/**
 * GET /api/webhook/whatsapp — Meta webhook verification
 */
function verifyWebhook(req, res) {
  const mode = req.query['hub.mode']
  const token = req.query['hub.verify_token']
  const challenge = req.query['hub.challenge']

  if (mode === 'subscribe' && token) {
    // We verify per-tenant: find the tenant with this verifyToken
    Tenant.findOne({ 'whatsapp.verifyToken': token }).lean()
      .then((tenant) => {
        if (tenant) {
          logger.info('Webhook verified for tenant', { tenantId: String(tenant._id) })
          res.status(200).send(challenge)
        } else {
          logger.warn('Webhook verification failed — unknown verify token')
          res.sendStatus(403)
        }
      })
      .catch(() => res.sendStatus(403))
    return
  }

  res.sendStatus(403)
}

/**
 * POST /api/webhook/whatsapp — receive inbound messages
 * Returns 200 immediately; processing happens via Bull queue.
 */
async function receiveWebhook(req, res) {
  // Always return 200 immediately so Meta doesn't retry
  res.sendStatus(200)

  const payload = req.body
  const { valid, error: validationError } = validateWebhookPayload(payload)

  if (!valid) {
    logger.warn('Invalid webhook payload structure', { error: validationError })
    return
  }

  // Extract phoneNumberId to identify the tenant
  const phoneNumberId = payload?.entry?.[0]?.changes?.[0]?.value?.metadata?.phone_number_id ?? null

  if (!phoneNumberId) {
    logger.warn('Webhook payload missing phone_number_id')
    return
  }

  try {
    const tenant = await Tenant.findOne({ 'whatsapp.phoneNumberId': phoneNumberId }).lean()
    if (!tenant) {
      logger.warn('Webhook received for unknown phoneNumberId', { phoneNumberId })
      return
    }

    const queue = getMessageQueue()
    await queue.add(
      { tenantId: String(tenant._id), rawPayload: payload },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: 100,
        removeOnFail: 50
      }
    )

    logger.info('Webhook job queued', { tenantId: String(tenant._id), phoneNumberId })
  } catch (error) {
    logger.error('Failed to queue webhook job', { phoneNumberId, error: error.message })
  }
}

module.exports = { verifyWebhook, receiveWebhook }
