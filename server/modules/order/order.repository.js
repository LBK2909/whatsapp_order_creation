const Order = require('./order.schema')
const { DatabaseError } = require('../../utils/errors')

async function createOrder(orderData) {
  try {
    return await Order.create(orderData)
  } catch (error) {
    throw new DatabaseError('create', 'Order', error.message)
  }
}

async function findOrderById(tenantId, orderId) {
  try {
    return await Order.findOne({ _id: orderId, tenantId })
      .populate('customerId', 'name phone waId')
      .lean()
  } catch (error) {
    throw new DatabaseError('findOne', 'Order', error.message)
  }
}

async function findOrdersByTenant(tenantId, filters, pagination) {
  try {
    const query = { tenantId }
    if (filters.status) query.status = filters.status
    if (filters.dateFrom || filters.dateTo) {
      query.createdAt = {}
      if (filters.dateFrom) query.createdAt.$gte = new Date(filters.dateFrom)
      if (filters.dateTo) query.createdAt.$lte = new Date(filters.dateTo)
    }
    if (filters.waId) query.waId = filters.waId

    const [data, total] = await Promise.all([
      Order.find(query)
        .populate('customerId', 'name phone waId')
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      Order.countDocuments(query)
    ])

    return { data, total }
  } catch (error) {
    throw new DatabaseError('find', 'Order', error.message)
  }
}

async function updateOrderStatus(tenantId, orderId, status, changedBy = 'system') {
  try {
    return await Order.findOneAndUpdate(
      { _id: orderId, tenantId },
      {
        $set: { status },
        $push: { statusHistory: { status, changedBy, changedAt: new Date() } }
      },
      { new: true }
    ).lean()
  } catch (error) {
    throw new DatabaseError('update', 'Order', error.message)
  }
}

async function cancelOrder(tenantId, orderId, cancelReason, changedBy = 'system') {
  try {
    return await Order.findOneAndUpdate(
      { _id: orderId, tenantId, status: { $nin: ['DELIVERED', 'CANCELLED'] } },
      {
        $set: { status: 'CANCELLED', cancelReason },
        $push: { statusHistory: { status: 'CANCELLED', changedBy, changedAt: new Date() } }
      },
      { new: true }
    ).lean()
  } catch (error) {
    throw new DatabaseError('update', 'Order', error.message)
  }
}

async function findLatestPendingOrder(tenantId, waId) {
  try {
    return await Order.findOne({ tenantId, waId, status: 'PENDING' })
      .sort({ createdAt: -1 })
      .lean()
  } catch (error) {
    throw new DatabaseError('findOne', 'Order', error.message)
  }
}

async function getOrderCountByStatus(tenantId) {
  try {
    const result = await Order.aggregate([
      { $match: { tenantId: require('mongoose').Types.ObjectId.createFromHexString(tenantId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ])
    return result.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {})
  } catch (error) {
    throw new DatabaseError('aggregate', 'Order', error.message)
  }
}

module.exports = {
  createOrder,
  findOrderById,
  findOrdersByTenant,
  updateOrderStatus,
  cancelOrder,
  findLatestPendingOrder,
  getOrderCountByStatus
}
