const { v4: uuidv4 } = require('uuid')
const { runWithContext } = require('../utils/logger')

/**
 * Middleware: assign a UUID v4 request ID to every incoming request.
 * Stored in AsyncLocalStorage so all logger calls in this request auto-include it.
 */
function requestIdMiddleware(req, res, next) {
  const requestId = req.headers['x-request-id'] || uuidv4()
  res.locals.requestId = requestId
  res.setHeader('X-Request-Id', requestId)

  runWithContext({ requestId }, () => next())
}

module.exports = requestIdMiddleware
