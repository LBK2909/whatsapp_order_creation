const { getRedisClient } = require('../../config/redis')
const logger = require('../../utils/logger')

const SESSION_TTL = 30 * 60 // 30 minutes in seconds

/**
 * Build the Redis key for a session
 */
function sessionKey(tenantId, waId) {
  return `session:${tenantId}:${waId}`
}

/**
 * Get session data from Redis
 * @param {string} tenantId
 * @param {string} waId
 * @returns {Promise<Object|null>}
 */
async function getSession(tenantId, waId) {
  try {
    const redis = getRedisClient()
    const raw = await redis.get(sessionKey(tenantId, waId))
    return raw ? JSON.parse(raw) : null
  } catch (error) {
    logger.error('getSession failed', { tenantId, error: error.message })
    return null
  }
}

/**
 * Set / update session data in Redis, resetting TTL
 * @param {string} tenantId
 * @param {string} waId
 * @param {Object} sessionData
 */
async function setSession(tenantId, waId, sessionData) {
  try {
    const redis = getRedisClient()
    await redis.set(
      sessionKey(tenantId, waId),
      JSON.stringify(sessionData),
      'EX',
      SESSION_TTL
    )
  } catch (error) {
    logger.error('setSession failed', { tenantId, error: error.message })
  }
}

/**
 * Delete a session from Redis
 * @param {string} tenantId
 * @param {string} waId
 */
async function deleteSession(tenantId, waId) {
  try {
    const redis = getRedisClient()
    await redis.del(sessionKey(tenantId, waId))
  } catch (error) {
    logger.error('deleteSession failed', { tenantId, error: error.message })
  }
}

module.exports = { getSession, setSession, deleteSession }
