const menuService = require('./menu.service')
const { HTTP_STATUS } = require('../../constants/httpStatus')

async function getCategories(req, res) {
  const data = await menuService.getCategories(req.tenantId)
  res.json({ success: true, data })
}

async function createCategory(req, res) {
  const data = await menuService.createCategory(req.tenantId, req.body)
  res.status(HTTP_STATUS.CREATED).json({ success: true, data })
}

async function updateCategory(req, res) {
  const data = await menuService.updateCategory(req.tenantId, req.params.id, req.body)
  res.json({ success: true, data })
}

async function deleteCategory(req, res) {
  await menuService.deleteCategory(req.tenantId, req.params.id)
  res.json({ success: true, message: 'Category deleted' })
}

async function getItems(req, res) {
  const data = await menuService.getItems(req.tenantId)
  res.json({ success: true, data })
}

async function createItem(req, res) {
  const data = await menuService.createItem(req.tenantId, req.body)
  res.status(HTTP_STATUS.CREATED).json({ success: true, data })
}

async function updateItem(req, res) {
  const data = await menuService.updateItem(req.tenantId, req.params.id, req.body)
  res.json({ success: true, data })
}

async function deleteItem(req, res) {
  await menuService.deleteItem(req.tenantId, req.params.id)
  res.json({ success: true, message: 'Item marked as unavailable' })
}

module.exports = {
  getCategories, createCategory, updateCategory, deleteCategory,
  getItems, createItem, updateItem, deleteItem
}
