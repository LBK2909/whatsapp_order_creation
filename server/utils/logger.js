const winston = require('winston')
const { AsyncLocalStorage } = require('async_hooks')
const path = require('path')
require('winston-daily-rotate-file')

const asyncLocalStorage = new AsyncLocalStorage()

/**
 * Get current request context (requestId, tenantId) from AsyncLocalStorage
 */
function getRequestContext() {
  return asyncLocalStorage.getStore() ?? {}
}

/**
 * Run a function within a request context store
 */
function runWithContext(store, fn) {
  return asyncLocalStorage.run(store, fn)
}

const { combine, timestamp, printf, colorize, json, errors } = winston.format

const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ timestamp: ts, level, message, service, ...meta }) => {
    const ctx = getRequestContext()
    const reqId = meta.requestId ?? ctx.requestId ?? ''
    const tenantId = meta.tenantId ?? ctx.tenantId ?? ''
    const metaStr = Object.keys(meta).length
      ? `\n  ${JSON.stringify(meta, null, 2)}`
      : ''
    const ctxStr = [reqId && `req:${reqId.slice(0, 8)}`, tenantId && `tenant:${tenantId}`]
      .filter(Boolean).join(' | ')
    return `${ts} [${level}]${ctxStr ? ` (${ctxStr})` : ''} ${message}${metaStr}`
  })
)

const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json()
)

const addContext = winston.format((info) => {
  const ctx = getRequestContext()
  if (ctx.requestId) info.requestId = info.requestId ?? ctx.requestId
  if (ctx.tenantId) info.tenantId = info.tenantId ?? ctx.tenantId
  info.service = 'whatsapp-saas'
  return info
})()

const isDev = process.env.NODE_ENV !== 'production'

const transports = [
  new winston.transports.Console({
    format: isDev ? devFormat : prodFormat
  })
]

if (!isDev) {
  transports.push(
    new winston.transports.DailyRotateFile({
      filename: path.join(__dirname, '../logs/error-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxFiles: '30d',
      format: combine(addContext, timestamp(), json())
    }),
    new winston.transports.DailyRotateFile({
      filename: path.join(__dirname, '../logs/combined-%DATE%.log'),
      datePattern: 'YYYY-MM-DD',
      maxFiles: '14d',
      format: combine(addContext, timestamp(), json())
    })
  )
}

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? 'info',
  format: combine(addContext, isDev ? devFormat : prodFormat),
  transports,
  exitOnError: false
})

module.exports = logger
module.exports.runWithContext = runWithContext
module.exports.getRequestContext = getRequestContext
