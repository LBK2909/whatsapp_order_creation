const Joi = require('joi')
const { ORDER_STATUS } = require('../../constants/orderStatus')

const updateStatusSchema = Joi.object({
  status: Joi.string().valid(...Object.values(ORDER_STATUS)).required()
})

const cancelOrderSchema = Joi.object({
  cancelReason: Joi.string().trim().max(500).optional().allow('')
})

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true })
    if (error) {
      const errors = error.details.map((d) => ({ field: d.context?.key, message: d.message }))
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: 'Validation failed', errors })
    }
    req.body = value
    next()
  }
}

module.exports = { validate, updateStatusSchema, cancelOrderSchema }
