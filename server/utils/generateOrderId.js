const Order = require('../modules/order/order.schema')

/**
 * Generate a sequential order ID in the format ORD-YYYYMMDD-XXXX
 * @param {string} tenantId
 * @returns {Promise<string>}
 */
async function generateOrderId(tenantId) {
  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')

  const prefix = `ORD-${dateStr}-`
  const regex = new RegExp(`^${prefix}\\d{4}$`)

  const lastOrder = await Order.findOne(
    { tenantId, orderId: { $regex: regex } },
    { orderId: 1 },
    { sort: { createdAt: -1 } }
  ).lean()

  let sequence = 1
  if (lastOrder?.orderId) {
    const lastSeq = parseInt(lastOrder.orderId.split('-').pop(), 10)
    sequence = lastSeq + 1
  }

  return `${prefix}${String(sequence).padStart(4, '0')}`
}

module.exports = { generateOrderId }
