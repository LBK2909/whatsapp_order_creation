const mongoose = require('mongoose')
const { Schema } = mongoose

const userSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['OWNER', 'STAFF'],
      default: 'STAFF'
    },
    isActive: { type: Boolean, default: true },
    refreshTokenHash: { type: String, default: null }
  },
  { timestamps: true }
)

userSchema.index({ tenantId: 1, email: 1 })

module.exports = mongoose.model('User', userSchema)
