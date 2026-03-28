const jwt = require('jsonwebtoken')
const config = require('../config')
const { AuthError } = require('../utils/errors')
const User = require('../modules/auth/user.schema')
const logger = require('../utils/logger')

/**
 * Middleware: verify JWT access token from Authorization header.
 * Attaches req.user and req.tenantId on success.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AuthError('Missing or malformed Authorization header')
    }

    const token = authHeader.slice(7)
    const payload = jwt.verify(token, config.jwt.accessSecret)

    const user = await User.findById(payload.userId).select('-passwordHash -refreshTokenHash').lean()
    if (!user || !user.isActive) {
      throw new AuthError('User not found or inactive')
    }

    req.user = user
    req.userId = String(user._id)
    req.tenantId = String(user.tenantId)

    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AuthError('Access token expired'))
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new AuthError('Invalid access token'))
    }
    if (error instanceof AuthError) return next(error)

    logger.error('authenticate middleware error', { error: error.message })
    next(new AuthError('Authentication failed'))
  }
}

module.exports = authenticate
