const conversationService = require('./conversation.service')
const Joi = require('joi')

async function getConversation(req, res) {
  const conversation = await conversationService.getConversation(req.tenantId, req.params.waId)
  res.json({ success: true, data: conversation })
}

async function sendReply(req, res) {
  const { error, value } = Joi.object({
    text: Joi.string().trim().min(1).max(4096).required()
  }).validate(req.body)

  if (error) {
    return res.status(400).json({ success: false, message: error.message })
  }

  const message = await conversationService.sendAdminReply(
    req.tenantId, req.params.waId, value.text, req.userId
  )
  res.json({ success: true, data: message })
}

module.exports = { getConversation, sendReply }
