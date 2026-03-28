const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const cookieParser = require('cookie-parser')
const morgan = require('morgan')
const config = require('./config')
const logger = require('./utils/logger')
const requestIdMiddleware = require('./middlewares/requestId')
const errorHandler = require('./middlewares/errorHandler')
const { apiLimiter } = require('./middlewares/rateLimiter')

// Route modules
const authRoutes = require('./modules/auth/auth.routes')
const webhookRoutes = require('./modules/webhook/webhook.routes')
const orderRoutes = require('./modules/order/order.routes')
const menuRoutes = require('./modules/menu/menu.routes')
const customerRoutes = require('./modules/customer/customer.routes')
const conversationRoutes = require('./modules/conversation/conversation.routes')
const tenantRoutes = require('./modules/tenant/tenant.routes')

const app = express()

// ─── Security ─────────────────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: config.app.corsOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id']
}))

// ─── Request ID (must be first) ───────────────────────────────────────────────
app.use(requestIdMiddleware)

// ─── HTTP Logging ─────────────────────────────────────────────────────────────
app.use(morgan('combined', {
  stream: { write: (msg) => logger.http(msg.trim()) },
  skip: (req) => req.path === '/health'
}))

// ─── Body Parsing (webhook uses raw body, handled in webhook.routes.js) ───────
app.use((req, res, next) => {
  if (req.path === '/api/webhook/whatsapp' && req.method === 'POST') {
    return next() // webhook route handles its own parsing
  }
  express.json({ limit: '1mb' })(req, res, next)
})
app.use(cookieParser())

// ─── Rate Limiting (global) ───────────────────────────────────────────────────
app.use('/api', apiLimiter)

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', async (req, res) => {
  const mongoose = require('mongoose')
  const { getRedisClient } = require('./config/redis')

  const dbState = mongoose.connection.readyState
  const dbStatus = dbState === 1 ? 'connected' : 'disconnected'

  let redisStatus = 'unknown'
  try {
    const redis = getRedisClient()
    await redis.ping()
    redisStatus = 'connected'
  } catch {
    redisStatus = 'disconnected'
  }

  res.json({
    status: 'ok',
    db: dbStatus,
    redis: redisStatus,
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  })
})

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/webhook', webhookRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/menu', menuRoutes)
app.use('/api/customers', customerRoutes)
app.use('/api/conversations', conversationRoutes)
app.use('/api/tenant', tenantRoutes)

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, code: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found` })
})

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler)

module.exports = app
