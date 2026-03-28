const Joi = require('joi')

const registerSchema = Joi.object({
  businessName: Joi.string().trim().min(2).max(100).required(),
  ownerName: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(8).max(128).required()
})

const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().required()
})

/**
 * Middleware factory for Joi body validation
 */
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

module.exports = { validate, registerSchema, loginSchema }
