/**
 * Wraps an async route handler so errors are forwarded to Express error middleware.
 * Usage: router.get('/path', asyncWrapper(controller.method))
 *
 * @param {Function} fn - Async express handler
 * @returns {Function}
 */
const asyncWrapper = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next)
}

module.exports = asyncWrapper
