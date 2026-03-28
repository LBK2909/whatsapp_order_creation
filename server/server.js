// Load config first — crashes if required env vars are missing
const config = require('./config')
const logger = require('./utils/logger')
const { connectDB, closeDB } = require('./config/db')
const { getRedisClient, closeRedis } = require('./config/redis')
const { closeMessageQueue } = require('./queues/messageQueue')
const { registerMessageProcessor } = require('./queues/messageProcessor')
const app = require('./app')

let server

async function start() {
  try {
    // Connect MongoDB
    await connectDB()

    // Initialize Redis (creates client + verifies connectivity)
    const redis = getRedisClient()
    await redis.ping()
    logger.info('Redis connected')

    // Start Bull message processor
    registerMessageProcessor()

    // Start HTTP server
    server = app.listen(config.app.port, () => {
      logger.info(`Server started`, {
        port: config.app.port,
        env: config.app.nodeEnv,
        pid: process.pid
      })
    })

    server.on('error', (error) => {
      logger.error('HTTP server error', { error: error.message })
      process.exit(1)
    })
  } catch (error) {
    logger.error('Failed to start server', { error: error.message, stack: error.stack })
    process.exit(1)
  }
}

// ─── Graceful Shutdown ────────────────────────────────────────────────────────

async function shutdown(signal) {
  logger.info(`${signal} received — shutting down gracefully`)

  if (!server) {
    process.exit(0)
    return
  }

  // 1. Stop accepting new connections
  server.close(async () => {
    logger.info('HTTP server closed')

    try {
      // 2. Drain Bull queue
      await closeMessageQueue()

      // 3. Close Redis
      await closeRedis()

      // 4. Close MongoDB
      await closeDB()

      logger.info('Server shut down gracefully')
      process.exit(0)
    } catch (error) {
      logger.error('Error during shutdown', { error: error.message })
      process.exit(1)
    }
  })

  // Force exit if shutdown takes too long
  setTimeout(() => {
    logger.error('Forced shutdown after timeout')
    process.exit(1)
  }, 10000)
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

// ─── Process Safety ───────────────────────────────────────────────────────────

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', { reason: String(reason) })
})

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { error: error.message, stack: error.stack })
  process.exit(1)
})

start()
