const whatsappApi = require('../../integrations/whatsapp/whatsapp.api')
const Tenant = require('../tenant/tenant.schema')
const messages = require('../../constants/messages')
const logger = require('../../utils/logger')

/**
 * Send a new order alert to the tenant's admin WhatsApp number.
 *
 * @param {string} tenantId
 * @param {Object} order - Order document
 * @param {string} customerName
 */
async function notifyAdminNewOrder(tenantId, order, customerName) {
  try {
    const tenant = await Tenant.findById(tenantId).lean()
    const adminNumber = tenant?.whatsapp?.adminNumber
    if (!adminNumber || !tenant?.whatsapp?.accessToken) {
      logger.debug('Admin notification skipped — no admin number or access token', { tenantId })
      return
    }

    const messageText = messages.adminNewOrder(
      order.orderId,
      customerName,
      order.contactPhone,
      order.total,
      order.deliveryAddress,
      order.items
    )

    await whatsappApi.sendText(tenant, adminNumber, messageText)
    logger.info('Admin notified of new order', { tenantId, orderId: order.orderId, adminNumber })
  } catch (error) {
    logger.error('notifyAdminNewOrder failed', { tenantId, orderId: order?.orderId, error: error.message })
    // Non-fatal — do not rethrow
  }
}

module.exports = { notifyAdminNewOrder }
