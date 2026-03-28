const { createWhatsAppClient } = require('./whatsapp.client')
const { retryWithBackoff } = require('../../utils/retry')
const { WhatsAppAPIError } = require('../../utils/errors')
const logger = require('../../utils/logger')

/**
 * Send a plain text message via WhatsApp Cloud API.
 *
 * @param {Object} tenant - Tenant document
 * @param {string} toWaId - Recipient WhatsApp ID
 * @param {string} text - Message text
 */
async function sendText(tenant, toWaId, text) {
  return retryWithBackoff(
    () => _sendMessage(tenant, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: toWaId,
      type: 'text',
      text: { preview_url: false, body: text }
    }),
    { label: `sendText to ${toWaId}` }
  )
}

/**
 * Send a WhatsApp interactive list message.
 *
 * @param {Object} tenant
 * @param {string} toWaId
 * @param {Object} listPayload - { header, body, footer, buttonText, sections }
 */
async function sendListMessage(tenant, toWaId, listPayload) {
  const { header, body, footer, buttonText, sections } = listPayload
  return retryWithBackoff(
    () => _sendMessage(tenant, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: toWaId,
      type: 'interactive',
      interactive: {
        type: 'list',
        header: header ? { type: 'text', text: header } : undefined,
        body: { text: body },
        footer: footer ? { text: footer } : undefined,
        action: {
          button: buttonText ?? 'View Options',
          sections
        }
      }
    }),
    { label: `sendListMessage to ${toWaId}` }
  )
}

/**
 * Send a WhatsApp interactive button message.
 *
 * @param {Object} tenant
 * @param {string} toWaId
 * @param {string} bodyText
 * @param {Array<{id: string, title: string}>} buttons
 */
async function sendButtonMessage(tenant, toWaId, bodyText, buttons) {
  const whatsappButtons = buttons.slice(0, 3).map((btn) => ({
    type: 'reply',
    reply: { id: btn.id, title: btn.title.slice(0, 20) }
  }))

  return retryWithBackoff(
    () => _sendMessage(tenant, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: toWaId,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: bodyText },
        action: { buttons: whatsappButtons }
      }
    }),
    { label: `sendButtonMessage to ${toWaId}` }
  )
}

/**
 * Send an image message with optional caption.
 *
 * @param {Object} tenant
 * @param {string} toWaId
 * @param {string} imageUrl
 * @param {string} [caption]
 */
async function sendImageMessage(tenant, toWaId, imageUrl, caption = '') {
  return retryWithBackoff(
    () => _sendMessage(tenant, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: toWaId,
      type: 'image',
      image: { link: imageUrl, caption }
    }),
    { label: `sendImageMessage to ${toWaId}` }
  )
}

/**
 * Mark a specific message as read.
 *
 * @param {Object} tenant
 * @param {string} messageId
 */
async function markAsRead(tenant, messageId) {
  try {
    const client = createWhatsAppClient(tenant.whatsapp?.accessToken)
    await client.post(`/${tenant.whatsapp?.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      status: 'read',
      message_id: messageId
    })
  } catch (error) {
    // Non-critical: log and continue
    logger.warn('Failed to mark message as read', {
      messageId,
      error: error.message
    })
  }
}

/**
 * Send a reply (context-linked) text message.
 *
 * @param {Object} tenant
 * @param {string} toWaId
 * @param {string} text
 * @param {string} replyToMessageId
 */
async function sendReply(tenant, toWaId, text, replyToMessageId) {
  return retryWithBackoff(
    () => _sendMessage(tenant, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: toWaId,
      context: { message_id: replyToMessageId },
      type: 'text',
      text: { preview_url: false, body: text }
    }),
    { label: `sendReply to ${toWaId}` }
  )
}

/**
 * Internal helper to send any message payload
 */
async function _sendMessage(tenant, payload) {
  try {
    const client = createWhatsAppClient(tenant.whatsapp?.accessToken)
    const response = await client.post(`/${tenant.whatsapp?.phoneNumberId}/messages`, payload)
    return response.data
  } catch (error) {
    const statusCode = error.response?.status ?? 500
    const message = error.response?.data?.error?.message ?? error.message
    throw new WhatsAppAPIError(message, statusCode, error.response?.data)
  }
}

module.exports = { sendText, sendListMessage, sendButtonMessage, sendImageMessage, markAsRead, sendReply }
