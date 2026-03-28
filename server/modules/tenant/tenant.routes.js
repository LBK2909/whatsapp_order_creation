const express = require('express')
const asyncWrapper = require('../../middlewares/asyncWrapper')
const authenticate = require('../../middlewares/authenticate')
const validateTenant = require('../../middlewares/validateTenant')
const controller = require('./tenant.controller')

const router = express.Router()
router.use(authenticate, validateTenant)

router.get('/settings', asyncWrapper(controller.getSettings))
router.patch('/settings', asyncWrapper(controller.updateSettings))

module.exports = router
