const express = require('express')
const asyncWrapper = require('../../middlewares/asyncWrapper')
const authenticate = require('../../middlewares/authenticate')
const validateTenant = require('../../middlewares/validateTenant')
const controller = require('./conversation.controller')

const router = express.Router()
router.use(authenticate, validateTenant)

router.get('/:waId', asyncWrapper(controller.getConversation))
router.post('/:waId/reply', asyncWrapper(controller.sendReply))

module.exports = router
