const express = require('express')
const asyncWrapper = require('../../middlewares/asyncWrapper')
const authenticate = require('../../middlewares/authenticate')
const validateTenant = require('../../middlewares/validateTenant')
const controller = require('./menu.controller')
const { validate, categorySchema, itemSchema, itemUpdateSchema } = require('./menu.validator')

const router = express.Router()
router.use(authenticate, validateTenant)

router.get('/categories', asyncWrapper(controller.getCategories))
router.post('/categories', validate(categorySchema), asyncWrapper(controller.createCategory))
router.patch('/categories/:id', validate(categorySchema.fork(['name'], (f) => f.optional())), asyncWrapper(controller.updateCategory))
router.delete('/categories/:id', asyncWrapper(controller.deleteCategory))

router.get('/items', asyncWrapper(controller.getItems))
router.post('/items', validate(itemSchema), asyncWrapper(controller.createItem))
router.patch('/items/:id', validate(itemUpdateSchema), asyncWrapper(controller.updateItem))
router.delete('/items/:id', asyncWrapper(controller.deleteItem))

module.exports = router
