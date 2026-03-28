const Joi = require('joi')

// Minimal Joi schema to ensure the webhook payload has the expected Meta structure
const webhookPayloadSchema = Joi.object({
  object: Joi.string().valid('whatsapp_business_account').required(),
  entry: Joi.array().items(
    Joi.object({
      id: Joi.string().required(),
      changes: Joi.array().items(
        Joi.object({
          value: Joi.object({
            messaging_product: Joi.string(),
            metadata: Joi.object({
              display_phone_number: Joi.string(),
              phone_number_id: Joi.string().required()
            }).required(),
            contacts: Joi.array().optional(),
            messages: Joi.array().optional(),
            statuses: Joi.array().optional()
          }).required(),
          field: Joi.string()
        })
      ).required()
    })
  ).required()
}).options({ allowUnknown: true })

/**
 * Validate a raw Meta webhook payload
 * @param {Object} payload
 * @returns {{ valid: boolean, error?: string }}
 */
function validateWebhookPayload(payload) {
  const { error } = webhookPayloadSchema.validate(payload)
  if (error) {
    return { valid: false, error: error.message }
  }
  return { valid: true }
}

module.exports = { validateWebhookPayload }
