const express = require('express')
const validateWebhook = require('../../middlewares/validateWebhook')
const { webhookLimiter } = require('../../middlewares/rateLimiter')
const controller = require('./webhook.controller')

const router = express.Router()

// GET: Meta webhook verification (no signature needed)
router.get('/whatsapp', controller.verifyWebhook)

// POST: Inbound messages — use raw body for signature verification
router.post(
  '/whatsapp',
  webhookLimiter,
  express.raw({ type: 'application/json' }),
  validateWebhook,
  controller.receiveWebhook
)

module.exports = router
