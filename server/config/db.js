const mongoose = require('mongoose')
const config = require('./index')
const logger = require('../utils/logger')
const { retryWithBackoff } = require('../utils/retry')

/**
 * Connect to MongoDB Atlas with retry and event listeners
 */
async function connectDB() {
  await retryWithBackoff(
    () => mongoose.connect(config.db.uri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000
    }),
    { maxRetries: 5, baseDelayMs: 2000, label: 'MongoDB connect' }
  )

  logger.info('MongoDB connected', { host: mongoose.connection.host })

  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB connection error', { error: err.message })
  })

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected')
  })

  mongoose.connection.on('reconnected', () => {
    logger.info('MongoDB reconnected')
  })
}

/**
 * Gracefully close the MongoDB connection
 */
async function closeDB() {
  try {
    await mongoose.connection.close()
    logger.info('MongoDB connection closed')
  } catch (error) {
    logger.error('Error closing MongoDB connection', { error: error.message })
  }
}

module.exports = { connectDB, closeDB }
