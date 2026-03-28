const express = require('express')
const asyncWrapper = require('../../middlewares/asyncWrapper')
const authenticate = require('../../middlewares/authenticate')
const validateTenant = require('../../middlewares/validateTenant')
const controller = require('./customer.controller')

const router = express.Router()
router.use(authenticate, validateTenant)

router.get('/', asyncWrapper(controller.getCustomers))
router.get('/:id', asyncWrapper(controller.getCustomerById))

module.exports = router
