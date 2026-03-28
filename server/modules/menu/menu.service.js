const menuRepo = require('./menu.repository')
const { AppError } = require('../../utils/errors')
const logger = require('../../utils/logger')

// ─── Categories ───────────────────────────────────────────────────────────────

async function getCategories(tenantId) {
  try {
    return await menuRepo.findCategories(tenantId)
  } catch (error) {
    logger.error('getCategories failed', { tenantId, error: error.message })
    throw new AppError('GET_CATEGORIES_FAILED', error.message, 500)
  }
}

async function createCategory(tenantId, data) {
  try {
    return await menuRepo.createCategory(tenantId, data)
  } catch (error) {
    logger.error('createCategory failed', { tenantId, error: error.message })
    throw new AppError('CREATE_CATEGORY_FAILED', error.message, 500)
  }
}

async function updateCategory(tenantId, categoryId, data) {
  try {
    const updated = await menuRepo.updateCategory(tenantId, categoryId, data)
    if (!updated) throw new AppError('CATEGORY_NOT_FOUND', 'Category not found', 404)
    return updated
  } catch (error) {
    if (error instanceof AppError) throw error
    throw new AppError('UPDATE_CATEGORY_FAILED', error.message, 500)
  }
}

async function deleteCategory(tenantId, categoryId) {
  try {
    const deleted = await menuRepo.deleteCategory(tenantId, categoryId)
    if (!deleted) throw new AppError('CATEGORY_NOT_FOUND', 'Category not found', 404)
    return deleted
  } catch (error) {
    if (error instanceof AppError) throw error
    throw new AppError('DELETE_CATEGORY_FAILED', error.message, 500)
  }
}

// ─── Items ────────────────────────────────────────────────────────────────────

async function getItems(tenantId) {
  try {
    return await menuRepo.findItems(tenantId, true)
  } catch (error) {
    logger.error('getItems failed', { tenantId, error: error.message })
    throw new AppError('GET_ITEMS_FAILED', error.message, 500)
  }
}

async function createItem(tenantId, data) {
  try {
    return await menuRepo.createItem(tenantId, data)
  } catch (error) {
    logger.error('createItem failed', { tenantId, error: error.message })
    throw new AppError('CREATE_ITEM_FAILED', error.message, 500)
  }
}

async function updateItem(tenantId, itemId, data) {
  try {
    const updated = await menuRepo.updateItem(tenantId, itemId, data)
    if (!updated) throw new AppError('ITEM_NOT_FOUND', 'Menu item not found', 404)
    return updated
  } catch (error) {
    if (error instanceof AppError) throw error
    throw new AppError('UPDATE_ITEM_FAILED', error.message, 500)
  }
}

async function deleteItem(tenantId, itemId) {
  try {
    const deleted = await menuRepo.softDeleteItem(tenantId, itemId)
    if (!deleted) throw new AppError('ITEM_NOT_FOUND', 'Menu item not found', 404)
    return deleted
  } catch (error) {
    if (error instanceof AppError) throw error
    throw new AppError('DELETE_ITEM_FAILED', error.message, 500)
  }
}

module.exports = {
  getCategories, createCategory, updateCategory, deleteCategory,
  getItems, createItem, updateItem, deleteItem
}
