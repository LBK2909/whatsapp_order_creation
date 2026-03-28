const express = require('express')
const asyncWrapper = require('../../middlewares/asyncWrapper')
const authenticate = require('../../middlewares/authenticate')
const validateTenant = require('../../middlewares/validateTenant')
const controller = require('./order.controller')
const { validate, updateStatusSchema, cancelOrderSchema } = require('./order.validator')

const router = express.Router()
router.use(authenticate, validateTenant)

router.get('/', asyncWrapper(controller.getOrders))
router.get('/stats', asyncWrapper(controller.getOrderStats))
router.get('/:id', asyncWrapper(controller.getOrderById))
router.patch('/:id/status', validate(updateStatusSchema), asyncWrapper(controller.updateOrderStatus))
router.patch('/:id/cancel', validate(cancelOrderSchema), asyncWrapper(controller.cancelOrder))

module.exports = router
