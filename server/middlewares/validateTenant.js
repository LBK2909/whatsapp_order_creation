const Tenant = require('../modules/tenant/tenant.schema')
const { TenantNotFoundError } = require('../utils/errors')
const logger = require('../utils/logger')
const { runWithContext, getRequestContext } = require('../utils/logger')

/**
 * Middleware: load and attach tenant config from DB using tenantId in JWT.
 * Must run after authenticate middleware.
 * Rejects if tenant is inactive or not found.
 */
async function validateTenant(req, res, next) {
  try {
    const tenantId = req.tenantId
    if (!tenantId) {
      return next(new TenantNotFoundError('(missing)'))
    }

    const tenant = await Tenant.findById(tenantId).lean()
    if (!tenant) {
      throw new TenantNotFoundError(tenantId)
    }
    if (!tenant.isActive) {
      return next(new TenantNotFoundError(tenantId))
    }

    req.tenant = tenant

    // Propagate tenantId into AsyncLocalStorage context for logging
    const ctx = getRequestContext()
    runWithContext({ ...ctx, tenantId: String(tenantId) }, () => next())
  } catch (error) {
    if (error instanceof TenantNotFoundError) return next(error)
    logger.error('validateTenant error', { error: error.message })
    next(error)
  }
}

module.exports = validateTenant
