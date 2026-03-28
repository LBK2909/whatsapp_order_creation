const Conversation = require('./conversation.schema')
const { DatabaseError } = require('../../utils/errors')

async function findConversationByWaId(tenantId, waId) {
  try {
    return await Conversation.findOne({ tenantId, waId })
      .populate('customerId', 'name phone')
      .lean()
  } catch (error) {
    throw new DatabaseError('findOne', 'Conversation', error.message)
  }
}

async function appendMessage(tenantId, waId, message) {
  try {
    return await Conversation.findOneAndUpdate(
      { tenantId, waId },
      { $push: { messages: message } },
      { new: true, upsert: true }
    ).lean()
  } catch (error) {
    throw new DatabaseError('update', 'Conversation', error.message)
  }
}

module.exports = { findConversationByWaId, appendMessage }
