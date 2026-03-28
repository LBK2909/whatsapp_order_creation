const { getMessageQueue } = require('./messageQueue')
const { transformInbound } = require('../integrations/whatsapp/whatsapp.transformer')
const { handleMessage } = require('../modules/session/session.service')
const whatsappApi = require('../integrations/whatsapp/whatsapp.api')
const Tenant = require('../modules/tenant/tenant.schema')
const Conversation = require('../modules/conversation/conversation.schema')
const Customer = require('../modules/customer/customer.schema')
const logger = require('../utils/logger')
const { retryWithBackoff } = require('../utils/retry')

/**
 * Register the Bull job processor for incoming WhatsApp messages.
 * Call this once at server startup.
 */
function registerMessageProcessor() {
  const queue = getMessageQueue()

  queue.process(3, async (job) => {
    const { tenantId, rawPayload } = job.data

    try {
      await processMessage(tenantId, rawPayload)
    } catch (error) {
      logger.error('Message processor job failed', {
        jobId: job.id,
        tenantId,
        error: error.message,
        stack: error.stack
      })
      throw error // Bull will retry
    }
  })

  logger.info('Message processor registered')
}

/**
 * Process a single inbound WhatsApp message end-to-end.
 */
async function processMessage(tenantId, rawPayload) {
  const inbound = transformInbound(rawPayload)

  if (!inbound || !inbound.isMessage) {
    logger.debug('Non-message webhook event, skipping', { tenantId })
    return
  }

  const { waId, customerName, messageId, messageText, messageType } = inbound

  if (!waId || !messageId) {
    logger.warn('Missing waId or messageId, skipping', { tenantId })
    return
  }

  const tenant = await Tenant.findById(tenantId).lean()
  if (!tenant || !tenant.isActive) {
    logger.warn('Tenant not found or inactive', { tenantId })
    return
  }

  // Mark message as read (fire-and-forget)
  whatsappApi.markAsRead(tenant, messageId).catch(() => {})

  // Run the order flow state machine
  const { reply } = await handleMessage({
    tenantId,
    tenant,
    waId,
    customerName,
    messageText
  })

  // Send reply to customer
  if (reply) {
    await retryWithBackoff(
      () => whatsappApi.sendText(tenant, waId, reply),
      { label: `reply to ${waId}` }
    )
  }

  // Persist conversation asynchronously
  saveConversation(tenantId, waId, customerName, messageText, reply).catch((err) => {
    logger.warn('Failed to save conversation', { tenantId, waId, error: err.message })
  })
}

/**
 * Append messages to the conversation document
 */
async function saveConversation(tenantId, waId, customerName, inboundText, replyText) {
  const customer = await Customer.findOne({ tenantId, waId }).lean()

  const messagesToPush = []

  if (inboundText) {
    messagesToPush.push({ role: 'customer', content: inboundText, timestamp: new Date() })
  }
  if (replyText) {
    messagesToPush.push({ role: 'bot', content: replyText, timestamp: new Date() })
  }

  if (!messagesToPush.length) return

  await Conversation.findOneAndUpdate(
    { tenantId, waId },
    {
      $push: { messages: { $each: messagesToPush } },
      $setOnInsert: { customerId: customer?._id ?? null }
    },
    { upsert: true, new: true }
  )
}

module.exports = { registerMessageProcessor }
