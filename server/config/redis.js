const Redis = require('ioredis')
const config = require('./index')
const logger = require('../utils/logger')

let redisClient = null

/**
 * Create and configure Redis client with reconnect strategy
 */
function createRedisClient() {
  const client = new Redis(config.redis.url, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy(times) {
      const delay = Math.min(times * 500, 5000)
      logger.warn(`Redis retry attempt ${times}`, { delay })
      return delay
    },
    reconnectOnError(err) {
      logger.error('Redis reconnect on error', { error: err.message })
      return true
    }
  })

  client.on('connect', () => logger.info('Redis connecting'))
  client.on('ready', () => logger.info('Redis ready'))
  client.on('error', (err) => logger.error('Redis error', { error: err.message }))
  client.on('close', () => logger.warn('Redis connection closed'))
  client.on('reconnecting', () => logger.warn('Redis reconnecting'))

  return client
}

/**
 * Get or create the singleton Redis client
 */
function getRedisClient() {
  if (!redisClient) {
    redisClient = createRedisClient()
  }
  return redisClient
}

/**
 * Close the Redis connection gracefully
 */
async function closeRedis() {
  try {
    if (redisClient) {
      await redisClient.quit()
      logger.info('Redis connection closed')
    }
  } catch (error) {
    logger.error('Error closing Redis connection', { error: error.message })
  }
}

module.exports = { getRedisClient, closeRedis }
