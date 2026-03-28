const Tenant = require('./tenant.schema')
const { DatabaseError } = require('../../utils/errors')

async function findTenantById(tenantId) {
  try {
    return await Tenant.findById(tenantId).lean()
  } catch (error) {
    throw new DatabaseError('findOne', 'Tenant', error.message)
  }
}

async function updateTenantSettings(tenantId, settings) {
  try {
    const updateFields = {}
    for (const [key, value] of Object.entries(settings)) {
      updateFields[`settings.${key}`] = value
    }
    return await Tenant.findByIdAndUpdate(
      tenantId,
      { $set: updateFields },
      { new: true }
    ).lean()
  } catch (error) {
    throw new DatabaseError('update', 'Tenant', error.message)
  }
}

async function updateTenantWhatsApp(tenantId, whatsappConfig) {
  try {
    const updateFields = {}
    for (const [key, value] of Object.entries(whatsappConfig)) {
      updateFields[`whatsapp.${key}`] = value
    }
    return await Tenant.findByIdAndUpdate(
      tenantId,
      { $set: updateFields },
      { new: true }
    ).select('-passwordHash').lean()
  } catch (error) {
    throw new DatabaseError('update', 'Tenant', error.message)
  }
}

module.exports = { findTenantById, updateTenantSettings, updateTenantWhatsApp }
