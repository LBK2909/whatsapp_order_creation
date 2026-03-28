const tenantService = require('./tenant.service')

async function getSettings(req, res) {
  const data = await tenantService.getTenantSettings(req.tenantId)
  res.json({ success: true, data })
}

async function updateSettings(req, res) {
  const data = await tenantService.updateSettings(req.tenantId, req.body)
  res.json({ success: true, message: 'Settings updated', data })
}

module.exports = { getSettings, updateSettings }
