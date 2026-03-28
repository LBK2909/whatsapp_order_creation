const Customer = require('./customer.schema')
const { DatabaseError } = require('../../utils/errors')

async function findOrCreateCustomer(tenantId, waId, data = {}) {
  try {
    return await Customer.findOneAndUpdate(
      { tenantId, waId },
      { $setOnInsert: { name: data.name ?? 'Customer', phone: data.phone ?? waId } },
      { upsert: true, new: true }
    ).lean()
  } catch (error) {
    throw new DatabaseError('upsert', 'Customer', error.message)
  }
}

async function incrementOrderStats(tenantId, waId, orderTotal) {
  try {
    await Customer.findOneAndUpdate(
      { tenantId, waId },
      { $inc: { totalOrders: 1, totalSpent: orderTotal } }
    )
  } catch (error) {
    throw new DatabaseError('update', 'Customer', error.message)
  }
}

async function findCustomers(tenantId, pagination) {
  try {
    const [data, total] = await Promise.all([
      Customer.find({ tenantId })
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      Customer.countDocuments({ tenantId })
    ])
    return { data, total }
  } catch (error) {
    throw new DatabaseError('find', 'Customer', error.message)
  }
}

async function findCustomerById(tenantId, customerId) {
  try {
    return await Customer.findOne({ _id: customerId, tenantId }).lean()
  } catch (error) {
    throw new DatabaseError('findOne', 'Customer', error.message)
  }
}

module.exports = { findOrCreateCustomer, incrementOrderStats, findCustomers, findCustomerById }
