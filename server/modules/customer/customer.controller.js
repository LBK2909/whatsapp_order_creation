const customerService = require('./customer.service')
const { parsePagination, buildPaginatedResponse } = require('../../utils/pagination')

async function getCustomers(req, res) {
  const pagination = parsePagination(req.query)
  const { data, total } = await customerService.getCustomers(req.tenantId, pagination)
  res.json({ success: true, ...buildPaginatedResponse(data, { ...pagination, total }) })
}

async function getCustomerById(req, res) {
  const result = await customerService.getCustomerWithHistory(req.tenantId, req.params.id)
  res.json({ success: true, data: result })
}

module.exports = { getCustomers, getCustomerById }
