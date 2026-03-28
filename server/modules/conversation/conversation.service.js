const conversationRepo = require('./conversation.repository')
const whatsappApi = require('../../integrations/whatsapp/whatsapp.api')
const Tenant = require('../tenant/tenant.schema')
const { AppError } = require('../../utils/errors')
const logger = require('../../utils/logger')

async function getConversation(tenantId, waId) {
  try {
    const conversation = await conversationRepo.findConversationByWaId(tenantId, waId)
    if (!conversation) throw new AppError('CONVERSATION_NOT_FOUND', 'No conversation found', 404)
    return conversation
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('getConversation failed', { tenantId, waId, error: error.message })
    throw new AppError('GET_CONVERSATION_FAILED', error.message, 500)
  }
}

async function sendAdminReply(tenantId, waId, text, adminUserId) {
  try {
    const tenant = await Tenant.findById(tenantId).lean()
    if (!tenant?.whatsapp?.accessToken) {
      throw new AppError('WHATSAPP_NOT_CONFIGURED', 'WhatsApp is not configured for this tenant', 400)
    }

    await whatsappApi.sendText(tenant, waId, text)

    const message = {
      role: 'admin',
      content: text,
      type: 'text',
      timestamp: new Date()
    }

    await conversationRepo.appendMessage(tenantId, waId, message)

    logger.info('Admin reply sent', { tenantId, waId, adminUserId })
    return message
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('sendAdminReply failed', { tenantId, waId, error: error.message })
    throw new AppError('ADMIN_REPLY_FAILED', error.message, 500)
  }
}

module.exports = { getConversation, sendAdminReply }
