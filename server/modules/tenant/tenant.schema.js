const mongoose = require('mongoose')
const { Schema } = mongoose

const tenantSchema = new Schema(
  {
    businessName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    whatsapp: {
      phoneNumberId: { type: String, default: null },
      wabaId: { type: String, default: null },
      accessToken: { type: String, default: null },
      verifyToken: { type: String, default: null },
      adminNumber: { type: String, default: null }
    },
    settings: {
      menuDisplayMode: {
        type: String,
        enum: ['FLAT', 'CATEGORIZED'],
        default: 'FLAT'
      },
      paymentMethods: {
        type: [String],
        enum: ['UPI', 'COD'],
        default: ['COD']
      },
      upiId: { type: String, default: null },
      deliveryFee: { type: Number, default: 0, min: 0 },
      freeDeliveryAbove: { type: Number, default: null },
      gstEnabled: { type: Boolean, default: false },
      gstPercent: { type: Number, default: 0, min: 0, max: 100 },
      menuImagesEnabled: { type: Boolean, default: false },
      businessGreeting: { type: String, default: null },
      orderConfirmationMessage: { type: String, default: null }
    },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
)

tenantSchema.index({ email: 1 })
tenantSchema.index({ 'whatsapp.phoneNumberId': 1 })

module.exports = mongoose.model('Tenant', tenantSchema)
