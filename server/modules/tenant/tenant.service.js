const tenantRepo = require('./tenant.repository')
const { AppError, TenantNotFoundError } = require('../../utils/errors')
const logger = require('../../utils/logger')

async function getTenantSettings(tenantId) {
  try {
    const tenant = await tenantRepo.findTenantById(tenantId)
    if (!tenant) throw new TenantNotFoundError(tenantId)
    // Return settings + whatsapp config (mask token client-side)
    return {
      settings: tenant.settings,
      whatsapp: {
        phoneNumberId: tenant.whatsapp?.phoneNumberId,
        wabaId: tenant.whatsapp?.wabaId,
        verifyToken: tenant.whatsapp?.verifyToken,
        adminNumber: tenant.whatsapp?.adminNumber,
        hasAccessToken: !!tenant.whatsapp?.accessToken
      },
      businessName: tenant.businessName,
      ownerName: tenant.ownerName,
      email: tenant.email
    }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('getTenantSettings failed', { tenantId, error: error.message })
    throw new AppError('GET_SETTINGS_FAILED', error.message, 500)
  }
}

async function updateSettings(tenantId, settingsData) {
  try {
    const { whatsapp, ...settings } = settingsData

    let updated = null
    if (Object.keys(settings).length) {
      updated = await tenantRepo.updateTenantSettings(tenantId, settings)
    }
    if (whatsapp && Object.keys(whatsapp).length) {
      updated = await tenantRepo.updateTenantWhatsApp(tenantId, whatsapp)
    }

    if (!updated) throw new TenantNotFoundError(tenantId)

    logger.info('Tenant settings updated', { tenantId })
    return getTenantSettings(tenantId)
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('updateSettings failed', { tenantId, error: error.message })
    throw new AppError('UPDATE_SETTINGS_FAILED', error.message, 500)
  }
}

module.exports = { getTenantSettings, updateSettings }
