const User = require('./user.schema')
const Tenant = require('../tenant/tenant.schema')
const { DatabaseError } = require('../../utils/errors')

/**
 * Find a user by email (case insensitive)
 */
async function findUserByEmail(email) {
  try {
    return await User.findOne({ email: email.toLowerCase() }).lean()
  } catch (error) {
    throw new DatabaseError('findOne', 'User', error.message)
  }
}

/**
 * Find a user by ID
 */
async function findUserById(userId) {
  try {
    return await User.findById(userId).lean()
  } catch (error) {
    throw new DatabaseError('findById', 'User', error.message)
  }
}

/**
 * Create a new tenant and owner user atomically
 */
async function createTenantAndOwner({ tenantData, userData }) {
  try {
    const tenant = await Tenant.create(tenantData)
    const user = await User.create({ ...userData, tenantId: tenant._id })
    return { tenant, user }
  } catch (error) {
    throw new DatabaseError('create', 'Tenant+User', error.message)
  }
}

/**
 * Store hashed refresh token on user
 */
async function saveRefreshToken(userId, refreshTokenHash) {
  try {
    await User.findByIdAndUpdate(userId, { refreshTokenHash })
  } catch (error) {
    throw new DatabaseError('update', 'User', error.message)
  }
}

/**
 * Clear refresh token on logout
 */
async function clearRefreshToken(userId) {
  try {
    await User.findByIdAndUpdate(userId, { refreshTokenHash: null })
  } catch (error) {
    throw new DatabaseError('update', 'User', error.message)
  }
}

module.exports = {
  findUserByEmail,
  findUserById,
  createTenantAndOwner,
  saveRefreshToken,
  clearRefreshToken
}
