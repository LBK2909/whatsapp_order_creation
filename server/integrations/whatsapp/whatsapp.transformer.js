/**
 * Transform a raw Meta webhook payload into a normalized InboundMessage.
 *
 * @param {Object} rawPayload
 * @returns {{ waId, customerName, messageId, messageText, messageType, phoneNumberId, isMessage } | null}
 */
function transformInbound(rawPayload) {
  try {
    const entry = rawPayload?.entry?.[0]
    const change = entry?.changes?.[0]
    const value = change?.value

    if (!value) return null

    const phoneNumberId = value?.metadata?.phone_number_id ?? null
    const messages = value?.messages
    const contacts = value?.contacts

    // If no messages array or it's a status update, signal non-message event
    if (!messages || messages.length === 0) {
      return { isMessage: false, phoneNumberId }
    }

    const msg = messages[0]
    const contact = contacts?.[0]

    const waId = contact?.wa_id ?? msg?.from ?? null
    const customerName = contact?.profile?.name ?? 'Customer'
    const messageId = msg?.id ?? null
    const messageType = msg?.type ?? 'text'

    let messageText = ''
    if (messageType === 'text') {
      messageText = msg?.text?.body?.trim() ?? ''
    } else if (messageType === 'interactive') {
      // Button reply or list reply
      const interactiveType = msg?.interactive?.type
      if (interactiveType === 'button_reply') {
        messageText = msg?.interactive?.button_reply?.id ?? msg?.interactive?.button_reply?.title ?? ''
      } else if (interactiveType === 'list_reply') {
        messageText = msg?.interactive?.list_reply?.id ?? msg?.interactive?.list_reply?.title ?? ''
      }
    }

    return {
      isMessage: true,
      waId,
      customerName,
      messageId,
      messageText,
      messageType,
      phoneNumberId,
      rawMessage: msg
    }
  } catch (error) {
    return null
  }
}

module.exports = { transformInbound }
