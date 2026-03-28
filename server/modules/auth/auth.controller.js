const authService = require('./auth.service')
const { HTTP_STATUS } = require('../../constants/httpStatus')

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
}

async function register(req, res) {
  const { businessName, ownerName, email, password } = req.body
  const result = await authService.registerTenant({ businessName, ownerName, email, password })
  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Tenant registered successfully',
    data: {
      tenantId: String(result.tenant._id),
      businessName: result.tenant.businessName,
      email: result.tenant.email
    }
  })
}

async function login(req, res) {
  const { email, password } = req.body
  const result = await authService.login({ email, password })
  res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS)
  res.json({
    success: true,
    message: 'Login successful',
    data: { accessToken: result.accessToken, user: result.user }
  })
}

async function refresh(req, res) {
  const refreshToken = req.cookies?.refreshToken
  if (!refreshToken) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({ success: false, message: 'No refresh token' })
  }
  const result = await authService.refreshTokens(refreshToken)
  res.cookie('refreshToken', result.refreshToken, REFRESH_COOKIE_OPTIONS)
  res.json({ success: true, data: { accessToken: result.accessToken } })
}

async function logout(req, res) {
  await authService.logout(req.userId)
  res.clearCookie('refreshToken')
  res.json({ success: true, message: 'Logged out successfully' })
}

module.exports = { register, login, refresh, logout }
