const orderRepo = require('./order.repository')
const customerRepo = require('../customer/customer.repository')
const { generateOrderId } = require('../../utils/generateOrderId')
const { VALID_TRANSITIONS, STATUS_LABELS } = require('../../constants/orderStatus')
const { AppError } = require('../../utils/errors')
const notificationService = require('../notification/notification.service')
const whatsappApi = require('../../integrations/whatsapp/whatsapp.api')
const Tenant = require('../tenant/tenant.schema')
const messages = require('../../constants/messages')
const logger = require('../../utils/logger')

/**
 * Create a new order from a confirmed WhatsApp session.
 */
async function createOrder(tenantId, orderData, customerName) {
  try {
    const customer = await customerRepo.findOrCreateCustomer(tenantId, orderData.waId, {
      name: customerName,
      phone: orderData.contactPhone
    })

    const orderId = await generateOrderId(tenantId)

    const order = await orderRepo.createOrder({
      tenantId,
      orderId,
      customerId: customer._id,
      waId: orderData.waId,
      items: orderData.items,
      subtotal: orderData.subtotal,
      deliveryFee: orderData.deliveryFee,
      gstAmount: orderData.gstAmount,
      total: orderData.total,
      paymentMethod: orderData.paymentMethod,
      deliveryAddress: orderData.deliveryAddress,
      contactPhone: orderData.contactPhone,
      specialInstructions: orderData.specialInstructions,
      statusHistory: [{ status: 'PENDING', changedBy: 'system' }]
    })

    await customerRepo.incrementOrderStats(tenantId, orderData.waId, orderData.total)

    // Send admin notification (non-blocking)
    notificationService.notifyAdminNewOrder(tenantId, order, customerName).catch((err) => {
      logger.warn('Admin notification failed (non-fatal)', { tenantId, error: err.message })
    })

    logger.info('Order created', { tenantId, orderId, waId: orderData.waId })
    return order
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('createOrder failed', { tenantId, error: error.message })
    throw new AppError('ORDER_CREATE_FAILED', error.message, 500)
  }
}

/**
 * Update order status and notify customer via WhatsApp.
 */
async function updateOrderStatus(tenantId, orderId, newStatus, changedBy) {
  try {
    const order = await orderRepo.findOrderById(tenantId, orderId)
    if (!order) throw new AppError('ORDER_NOT_FOUND', 'Order not found', 404)

    const validNext = VALID_TRANSITIONS[order.status] ?? []
    if (!validNext.includes(newStatus)) {
      throw new AppError(
        'INVALID_STATUS_TRANSITION',
        `Cannot transition from ${order.status} to ${newStatus}`,
        400
      )
    }

    const updated = await orderRepo.updateOrderStatus(tenantId, orderId, newStatus, changedBy)

    // Notify customer
    notifyCustomerStatusUpdate(tenantId, order.waId, order.orderId, newStatus).catch((err) => {
      logger.warn('Customer status notification failed', { tenantId, orderId, error: err.message })
    })

    logger.info('Order status updated', { tenantId, orderId, from: order.status, to: newStatus })
    return updated
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('updateOrderStatus failed', { tenantId, orderId, error: error.message })
    throw new AppError('STATUS_UPDATE_FAILED', error.message, 500)
  }
}

/**
 * Cancel an order and notify the customer.
 */
async function cancelOrder(tenantId, orderId, cancelReason, changedBy) {
  try {
    const order = await orderRepo.findOrderById(tenantId, orderId)
    if (!order) throw new AppError('ORDER_NOT_FOUND', 'Order not found', 404)

    if (['DELIVERED', 'CANCELLED'].includes(order.status)) {
      throw new AppError('CANNOT_CANCEL', `Order is already ${order.status}`, 400)
    }

    const updated = await orderRepo.cancelOrder(tenantId, orderId, cancelReason, changedBy)

    notifyCustomerCancelled(tenantId, order.waId, order.orderId, cancelReason).catch((err) => {
      logger.warn('Customer cancel notification failed', { tenantId, orderId, error: err.message })
    })

    logger.info('Order cancelled', { tenantId, orderId, reason: cancelReason })
    return updated
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('cancelOrder failed', { tenantId, orderId, error: error.message })
    throw new AppError('CANCEL_FAILED', error.message, 500)
  }
}

/**
 * Get paginated orders for a tenant with optional filters.
 */
async function getOrders(tenantId, filters, pagination) {
  try {
    return await orderRepo.findOrdersByTenant(tenantId, filters, pagination)
  } catch (error) {
    logger.error('getOrders failed', { tenantId, error: error.message })
    throw new AppError('GET_ORDERS_FAILED', error.message, 500)
  }
}

/**
 * Get a single order by DB ID.
 */
async function getOrderById(tenantId, orderId) {
  try {
    const order = await orderRepo.findOrderById(tenantId, orderId)
    if (!order) throw new AppError('ORDER_NOT_FOUND', 'Order not found', 404)
    return order
  } catch (error) {
    if (error instanceof AppError) throw error
    throw new AppError('GET_ORDER_FAILED', error.message, 500)
  }
}

/**
 * Get order count summary by status.
 */
async function getOrderStats(tenantId) {
  try {
    return await orderRepo.getOrderCountByStatus(tenantId)
  } catch (error) {
    logger.error('getOrderStats failed', { tenantId, error: error.message })
    throw new AppError('STATS_FAILED', error.message, 500)
  }
}

// ─── Internal helpers ────────────────────────────────────────────────────────

async function notifyCustomerStatusUpdate(tenantId, waId, orderId, status) {
  const tenant = await Tenant.findById(tenantId).lean()
  if (!tenant?.whatsapp?.accessToken) return
  const label = STATUS_LABELS[status] ?? status
  await whatsappApi.sendText(tenant, waId, messages.statusUpdate(orderId, label))
}

async function notifyCustomerCancelled(tenantId, waId, orderId, reason) {
  const tenant = await Tenant.findById(tenantId).lean()
  if (!tenant?.whatsapp?.accessToken) return
  await whatsappApi.sendText(tenant, waId, messages.orderCancelledByAdmin(orderId, reason))
}

module.exports = { createOrder, updateOrderStatus, cancelOrder, getOrders, getOrderById, getOrderStats }
