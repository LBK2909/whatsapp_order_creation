/**
 * Base application error class
 */
class AppError extends Error {
  constructor(code, message, statusCode = 500, isOperational = true) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.statusCode = statusCode
    this.isOperational = isOperational
    Error.captureStackTrace(this, this.constructor)
  }
}

/**
 * WhatsApp Cloud API error
 */
class WhatsAppAPIError extends AppError {
  constructor(message, statusCode = 500, rawResponse = null) {
    super('WHATSAPP_API_ERROR', message, statusCode)
    this.name = 'WhatsAppAPIError'
    this.rawResponse = rawResponse
  }
}

/**
 * Session expired or missing
 */
class SessionExpiredError extends AppError {
  constructor(waId, tenantId) {
    super('SESSION_EXPIRED', `Session expired for waId ${waId}`, 400)
    this.name = 'SessionExpiredError'
    this.waId = waId
    this.tenantId = tenantId
  }
}

/**
 * Order field validation failure
 */
class OrderValidationError extends AppError {
  constructor(field, message) {
    super('ORDER_VALIDATION_ERROR', message, 400)
    this.name = 'OrderValidationError'
    this.field = field
  }
}

/**
 * Database operation failure
 */
class DatabaseError extends AppError {
  constructor(operation, collection, message) {
    super('DATABASE_ERROR', message, 500)
    this.name = 'DatabaseError'
    this.operation = operation
    this.collection = collection
  }
}

/**
 * Tenant not found
 */
class TenantNotFoundError extends AppError {
  constructor(tenantId) {
    super('TENANT_NOT_FOUND', `Tenant ${tenantId} not found`, 404)
    this.name = 'TenantNotFoundError'
    this.tenantId = tenantId
  }
}

/**
 * Authentication / authorization failure
 */
class AuthError extends AppError {
  constructor(message) {
    super('AUTH_ERROR', message, 401)
    this.name = 'AuthError'
  }
}

module.exports = {
  AppError,
  WhatsAppAPIError,
  SessionExpiredError,
  OrderValidationError,
  DatabaseError,
  TenantNotFoundError,
  AuthError
}
