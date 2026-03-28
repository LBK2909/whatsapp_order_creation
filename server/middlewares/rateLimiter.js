const rateLimit = require('express-rate-limit')

/**
 * General API rate limiter: 60 requests per minute per IP
 */
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, code: 'RATE_LIMIT', message: 'Too many requests, please try again later.' }
})

/**
 * Auth endpoints limiter: 10 requests per minute per IP
 */
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, code: 'RATE_LIMIT', message: 'Too many auth attempts, please try again later.' }
})

/**
 * Webhook limiter: 300 requests per minute per IP (Meta can send bursts)
 */
const webhookLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => false,
  message: { success: false, code: 'RATE_LIMIT', message: 'Webhook rate limit exceeded.' }
})

module.exports = { apiLimiter, authLimiter, webhookLimiter }
