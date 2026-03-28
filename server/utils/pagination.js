/**
 * Parse pagination params from query string
 * @param {Object} query - req.query
 * @returns {{ page: number, limit: number, skip: number }}
 */
function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1)
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20))
  const skip = (page - 1) * limit
  return { page, limit, skip }
}

/**
 * Build a standard paginated API response
 * @param {Array} data
 * @param {{ page: number, limit: number, total: number }} meta
 * @returns {Object}
 */
function buildPaginatedResponse(data, { page, limit, total }) {
  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    }
  }
}

module.exports = { parsePagination, buildPaginatedResponse }
