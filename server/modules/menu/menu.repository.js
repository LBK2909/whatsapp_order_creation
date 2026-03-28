const { MenuItem, MenuCategory } = require('./menu.schema')
const { DatabaseError } = require('../../utils/errors')

// ─── Categories ───────────────────────────────────────────────────────────────

async function findCategories(tenantId) {
  try {
    return await MenuCategory.find({ tenantId }).sort({ sortOrder: 1, name: 1 }).lean()
  } catch (error) {
    throw new DatabaseError('find', 'MenuCategory', error.message)
  }
}

async function createCategory(tenantId, data) {
  try {
    return await MenuCategory.create({ tenantId, ...data })
  } catch (error) {
    throw new DatabaseError('create', 'MenuCategory', error.message)
  }
}

async function updateCategory(tenantId, categoryId, data) {
  try {
    return await MenuCategory.findOneAndUpdate(
      { _id: categoryId, tenantId },
      { $set: data },
      { new: true }
    ).lean()
  } catch (error) {
    throw new DatabaseError('update', 'MenuCategory', error.message)
  }
}

async function deleteCategory(tenantId, categoryId) {
  try {
    return await MenuCategory.findOneAndDelete({ _id: categoryId, tenantId }).lean()
  } catch (error) {
    throw new DatabaseError('delete', 'MenuCategory', error.message)
  }
}

// ─── Items ────────────────────────────────────────────────────────────────────

async function findItems(tenantId, includeUnavailable = true) {
  try {
    const query = { tenantId }
    if (!includeUnavailable) query.available = true
    return await MenuItem.find(query)
      .populate('categoryId', 'name')
      .sort({ sortOrder: 1, name: 1 })
      .lean()
  } catch (error) {
    throw new DatabaseError('find', 'MenuItem', error.message)
  }
}

async function findItemById(tenantId, itemId) {
  try {
    return await MenuItem.findOne({ _id: itemId, tenantId }).lean()
  } catch (error) {
    throw new DatabaseError('findOne', 'MenuItem', error.message)
  }
}

async function createItem(tenantId, data) {
  try {
    return await MenuItem.create({ tenantId, ...data })
  } catch (error) {
    throw new DatabaseError('create', 'MenuItem', error.message)
  }
}

async function updateItem(tenantId, itemId, data) {
  try {
    return await MenuItem.findOneAndUpdate(
      { _id: itemId, tenantId },
      { $set: data },
      { new: true }
    ).lean()
  } catch (error) {
    throw new DatabaseError('update', 'MenuItem', error.message)
  }
}

async function softDeleteItem(tenantId, itemId) {
  try {
    return await MenuItem.findOneAndUpdate(
      { _id: itemId, tenantId },
      { $set: { available: false } },
      { new: true }
    ).lean()
  } catch (error) {
    throw new DatabaseError('update', 'MenuItem', error.message)
  }
}

module.exports = {
  findCategories, createCategory, updateCategory, deleteCategory,
  findItems, findItemById, createItem, updateItem, softDeleteItem
}
