const mongoose = require('mongoose')
const { Schema } = mongoose

const customerSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true
    },
    waId: { type: String, required: true },
    name: { type: String, default: 'Customer' },
    phone: { type: String, default: null },
    defaultAddress: { type: String, default: null },
    totalOrders: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 }
  },
  { timestamps: true }
)

customerSchema.index({ tenantId: 1, waId: 1 }, { unique: true })

module.exports = mongoose.model('Customer', customerSchema)
