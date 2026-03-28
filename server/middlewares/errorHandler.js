const mongoose = require('mongoose')
const { JsonWebTokenError, TokenExpiredError } = require('jsonwebtoken')
const logger = require('../utils/logger')
const { AppError, AuthError } = require('../utils/errors')
const config = require('../config')

/**
 * Extract a structured error response from various error types
 */
function classifyError(err) {
  // Known operational app errors
  if (err instanceof AppError) {
    return { code: err.code, message: err.message, statusCode: err.statusCode }
  }

  // JWT errors
  if (err instanceof TokenExpiredError) {
    return { code: 'TOKEN_EXPIRED', message: 'Access token expired', statusCode: 401 }
  }
  if (err instanceof JsonWebTokenError) {
    return { code: 'INVALID_TOKEN', message: 'Invalid token', statusCode: 401 }
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message
    }))
    return {
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      statusCode: 400,
      errors
    }
  }

  // Mongoose cast error (e.g., invalid ObjectId)
  if (err.name === 'CastError') {
    return {
      code: 'INVALID_ID',
      message: `Invalid value for field: ${err.path}`,
      statusCode: 400
    }
  }

  // MongoDB duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0] ?? 'field'
    return {
      code: 'DUPLICATE_KEY',
      message: `A record with this ${field} already exists`,
      statusCode: 409
    }
  }

  // Default: unhandled internal error
  return { code: 'INTERNAL_ERROR', message: 'An internal server error occurred', statusCode: 500 }
}

/**
 * Global Express error handling middleware
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const { code, message, statusCode, errors } = classifyError(err)

  const requestId = res.locals?.requestId ?? 'unknown'
  const tenantId = req.tenantId ?? 'unknown'
  const userId = req.userId ?? 'anonymous'

  logger.error('Request error', {
    code,
    message,
    statusCode,
    requestId,
    tenantId,
    userId,
    method: req.method,
    url: req.originalUrl,
    stack: err.stack
  })

  const response = { success: false, code, message }
  if (errors) response.errors = errors
  if (config.app.isDev) response.stack = err.stack

  res.status(statusCode).json(response)
}

module.exports = errorHandler
