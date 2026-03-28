const orderService = require('./order.service')
const { parsePagination, buildPaginatedResponse } = require('../../utils/pagination')
const { HTTP_STATUS } = require('../../constants/httpStatus')

async function getOrders(req, res) {
  const pagination = parsePagination(req.query)
  const filters = {
    status: req.query.status,
    dateFrom: req.query.dateFrom,
    dateTo: req.query.dateTo,
    waId: req.query.waId
  }
  const { data, total } = await orderService.getOrders(req.tenantId, filters, pagination)
  res.json({ success: true, ...buildPaginatedResponse(data, { ...pagination, total }) })
}

async function getOrderById(req, res) {
  const order = await orderService.getOrderById(req.tenantId, req.params.id)
  res.json({ success: true, data: order })
}

async function updateOrderStatus(req, res) {
  const order = await orderService.updateOrderStatus(
    req.tenantId, req.params.id, req.body.status, req.userId
  )
  res.json({ success: true, message: 'Status updated', data: order })
}

async function cancelOrder(req, res) {
  const order = await orderService.cancelOrder(
    req.tenantId, req.params.id, req.body.cancelReason ?? '', req.userId
  )
  res.json({ success: true, message: 'Order cancelled', data: order })
}

async function getOrderStats(req, res) {
  const stats = await orderService.getOrderStats(req.tenantId)
  res.json({ success: true, data: stats })
}

module.exports = { getOrders, getOrderById, updateOrderStatus, cancelOrder, getOrderStats }
