const mongoose = require('mongoose')
const { Schema } = mongoose

const menuCategorySchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true
    },
    name: { type: String, required: true, trim: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
)

menuCategorySchema.index({ tenantId: 1, name: 1 })

const menuItemSchema = new Schema(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'MenuCategory',
      default: null
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, default: null },
    available: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 }
  },
  { timestamps: true }
)

menuItemSchema.index({ tenantId: 1, available: 1 })
menuItemSchema.index({ tenantId: 1, categoryId: 1 })

const MenuCategory = mongoose.model('MenuCategory', menuCategorySchema)
const MenuItem = mongoose.model('MenuItem', menuItemSchema)

module.exports = { MenuItem, MenuCategory }
