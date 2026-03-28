const Bull = require('bull')
const config = require('../config')
const logger = require('../utils/logger')

let messageQueue = null

/**
 * Get or create the Bull message queue singleton
 * @returns {Bull.Queue}
 */
function getMessageQueue() {
  if (!messageQueue) {
    messageQueue = new Bull('whatsapp-messages', config.redis.url, {
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: 100,
        removeOnFail: 200
      }
    })

    messageQueue.on('error', (err) => {
      logger.error('Bull queue error', { queue: 'whatsapp-messages', error: err.message })
    })

    messageQueue.on('failed', (job, err) => {
      logger.error('Bull job failed', {
        jobId: job.id,
        tenantId: job.data?.tenantId,
        error: err.message,
        attempts: job.attemptsMade
      })
    })

    messageQueue.on('stalled', (job) => {
      logger.warn('Bull job stalled', { jobId: job.id, tenantId: job.data?.tenantId })
    })

    messageQueue.on('completed', (job) => {
      logger.debug('Bull job completed', { jobId: job.id, tenantId: job.data?.tenantId })
    })

    logger.info('Message queue initialized')
  }

  return messageQueue
}

/**
 * Gracefully drain and close the queue
 */
async function closeMessageQueue() {
  try {
    if (messageQueue) {
      await messageQueue.close()
      logger.info('Message queue closed')
    }
  } catch (error) {
    logger.error('Error closing message queue', { error: error.message })
  }
}

module.exports = { getMessageQueue, closeMessageQueue }
