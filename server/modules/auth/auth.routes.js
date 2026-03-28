const express = require('express')
const asyncWrapper = require('../../middlewares/asyncWrapper')
const authenticate = require('../../middlewares/authenticate')
const { authLimiter } = require('../../middlewares/rateLimiter')
const controller = require('./auth.controller')
const { validate, registerSchema, loginSchema } = require('./auth.validator')

const router = express.Router()

router.post('/register', authLimiter, validate(registerSchema), asyncWrapper(controller.register))
router.post('/login', authLimiter, validate(loginSchema), asyncWrapper(controller.login))
router.post('/refresh', asyncWrapper(controller.refresh))
router.post('/logout', authenticate, asyncWrapper(controller.logout))

module.exports = router
