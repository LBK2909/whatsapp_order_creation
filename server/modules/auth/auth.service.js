const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { v4: uuidv4 } = require('uuid')
const config = require('../../config')
const logger = require('../../utils/logger')
const { AppError, AuthError } = require('../../utils/errors')
const authRepo = require('./auth.repository')

const SALT_ROUNDS = 12

/**
 * Register a new tenant with an owner user account.
 *
 * @param {{ businessName, ownerName, email, password }} data
 */
async function registerTenant(data) {
  try {
    const { businessName, ownerName, email, password } = data

    const existing = await authRepo.findUserByEmail(email)
    if (existing) {
      throw new AppError('EMAIL_TAKEN', 'An account with this email already exists', 409)
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
    const verifyToken = uuidv4()

    const { tenant, user } = await authRepo.createTenantAndOwner({
      tenantData: {
        businessName,
        ownerName,
        email,
        passwordHash,
        whatsapp: { verifyToken }
      },
      userData: {
        name: ownerName,
        email,
        passwordHash,
        role: 'OWNER'
      }
    })

    logger.info('Tenant registered', { tenantId: String(tenant._id), email })
    return { tenant, user }
  } catch (error) {
    if (error instanceof AppError) throw error
    logger.error('registerTenant failed', { email: data.email, error: error.message })
    throw new AppError('REGISTER_FAILED', error.message, 500)
  }
}

/**
 * Login a user and return access + refresh tokens.
 *
 * @param {{ email, password }} credentials
 * @returns {{ accessToken, refreshToken, user }}
 */
async function login(credentials) {
  try {
    const { email, password } = credentials

    const user = await authRepo.findUserByEmail(email)
    if (!user || !user.isActive) {
      throw new AuthError('Invalid email or password')
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      throw new AuthError('Invalid email or password')
    }

    const { accessToken, refreshToken, refreshTokenHash } = generateTokens(user)
    await authRepo.saveRefreshToken(String(user._id), refreshTokenHash)

    logger.info('User logged in', { userId: String(user._id), tenantId: String(user.tenantId) })

    return {
      accessToken,
      refreshToken,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: String(user.tenantId)
      }
    }
  } catch (error) {
    if (error instanceof AuthError) throw error
    logger.error('login failed', { email: credentials.email, error: error.message })
    throw new AppError('LOGIN_FAILED', error.message, 500)
  }
}

/**
 * Rotate tokens using a valid refresh token cookie.
 *
 * @param {string} refreshToken
 * @returns {{ accessToken, refreshToken }}
 */
async function refreshTokens(refreshToken) {
  try {
    const payload = jwt.verify(refreshToken, config.jwt.refreshSecret)
    const user = await authRepo.findUserById(payload.userId)

    if (!user || !user.isActive || !user.refreshTokenHash) {
      throw new AuthError('Invalid refresh token')
    }

    const isMatch = await bcrypt.compare(refreshToken, user.refreshTokenHash)
    if (!isMatch) {
      throw new AuthError('Refresh token mismatch — possible replay attack')
    }

    const { accessToken, refreshToken: newRefreshToken, refreshTokenHash } = generateTokens(user)
    await authRepo.saveRefreshToken(String(user._id), refreshTokenHash)

    return { accessToken, refreshToken: newRefreshToken }
  } catch (error) {
    if (error instanceof AuthError) throw error
    if (error.name === 'TokenExpiredError') throw new AuthError('Refresh token expired')
    if (error.name === 'JsonWebTokenError') throw new AuthError('Invalid refresh token')
    throw new AppError('REFRESH_FAILED', error.message, 500)
  }
}

/**
 * Invalidate refresh token on logout.
 *
 * @param {string} userId
 */
async function logout(userId) {
  try {
    await authRepo.clearRefreshToken(userId)
    logger.info('User logged out', { userId })
  } catch (error) {
    logger.error('logout failed', { userId, error: error.message })
    throw new AppError('LOGOUT_FAILED', error.message, 500)
  }
}

/**
 * Generate a new access + refresh token pair
 */
function generateTokens(user) {
  const payload = {
    userId: String(user._id),
    tenantId: String(user.tenantId),
    role: user.role
  }

  const accessToken = jwt.sign(payload, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn
  })

  const refreshToken = jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn
  })

  const refreshTokenHash = bcrypt.hashSync(refreshToken, 10)

  return { accessToken, refreshToken, refreshTokenHash }
}

module.exports = { registerTenant, login, refreshTokens, logout }
