const customerRepo = require('./customer.repository')
const orderRepo = require('../order/order.repository')
const { AppError } = require('../../utils/errors')
const logger = require('../../utils/logger')

async function getCustomers(tenantId, pagination) {
  try {
    return await customerRepo.findCustomers(tenantId, pagination)
  } catch (error) {
    logger.error('getCustomers failed', { tenantId, error: error.message })
    throw new AppError('GET_CUSTOMERS_FAILED', error.message, 500)
  }
}

async function getCustomerWithHistory(tenantId, customerId) {
  try {
    const customer = await customerRepo.findCustomerById(tenantId, customerId)
    if (!customer) throw new AppError('CUSTOMER_NOT_FOUND', 'Customer not found', 404)

    const { data: orders } = await orderRepo.findOrdersByTenant(
      tenantId,
      { waId: customer.waId },
      { skip: 0, limit: 50 }
    )

    return { customer, orders }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('getCustomerWithHistory failed', { tenantId, customerId, error: error.message })
    throw new AppError('GET_CUSTOMER_FAILED', error.message, 500)
  }
}

module.exports = { getCustomers, getCustomerWithHistory }
