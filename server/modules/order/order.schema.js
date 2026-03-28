const mongoose = require('mongoose')
const { Schema } = mongoose

const orderItemSchema = new Schema(
  {
    menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem' },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 }
  },
  { _id: false }
)

const statusHistorySchema = new Schema(
  {
    status: { type: String, required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: String, default: 'system' }
  },
  { _id: false }
)

const orderSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true
    },
    orderId: { type: String, unique: true, required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    waId: { type: String, index: true },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'],
      default: 'PENDING'
    },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, default: 0 },
    gstAmount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['UPI', 'COD'] },
    paymentStatus: { type: String, enum: ['PENDING', 'PAID'], default: 'PENDING' },
    deliveryAddress: { type: String, required: true },
    contactPhone: { type: String, required: true },
    specialInstructions: { type: String, default: '' },
    statusHistory: [statusHistorySchema],
    cancelReason: { type: String, default: null }
  },
  { timestamps: true }
)

orderSchema.index({ tenantId: 1, status: 1 })
orderSchema.index({ tenantId: 1, createdAt: -1 })
orderSchema.index({ tenantId: 1, waId: 1 })

module.exports = mongoose.model('Order', orderSchema)
