const Joi = require('joi')

const categorySchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  sortOrder: Joi.number().integer().min(0).default(0)
})

const itemSchema = Joi.object({
  name: Joi.string().trim().min(1).max(200).required(),
  description: Joi.string().trim().max(500).allow('').default(''),
  price: Joi.number().min(0).required(),
  categoryId: Joi.string().hex().length(24).allow(null).default(null),
  imageUrl: Joi.string().uri().allow(null, '').default(null),
  available: Joi.boolean().default(true),
  sortOrder: Joi.number().integer().min(0).default(0)
})

const itemUpdateSchema = itemSchema.fork(
  ['name', 'price'],
  (f) => f.optional()
)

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

module.exports = { validate, categorySchema, itemSchema, itemUpdateSchema }
