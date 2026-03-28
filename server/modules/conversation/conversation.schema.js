const mongoose = require('mongoose')
const { Schema } = mongoose

const messageSchema = new Schema(
  {
    role: { type: String, enum: ['customer', 'bot', 'admin'], required: true },
    content: { type: String, required: true },
    type: {
      type: String,
      enum: ['text', 'image', 'list', 'button'],
      default: 'text'
    },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
)

const conversationSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true
    },
    waId: { type: String, required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', default: null },
    messages: [messageSchema]
  },
  { timestamps: true }
)

conversationSchema.index({ tenantId: 1, waId: 1 })

module.exports = mongoose.model('Conversation', conversationSchema)
