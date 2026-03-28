const Joi = require('joi')
const path = require('path')

// Load .env based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production'
  ? '.env.production'
  : '.env.development'

require('dotenv').config({ path: path.resolve(__dirname, '../../', envFile) })

const schema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3000),

  MONGODB_URI: Joi.string().required().description('MongoDB Atlas connection string'),
  REDIS_URL: Joi.string().required().description('Redis connection URL'),

  JWT_ACCESS_SECRET: Joi.string().min(16).required(),
  JWT_REFRESH_SECRET: Joi.string().min(16).required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

  META_APP_SECRET: Joi.string().required().description('Meta app secret for webhook verification'),
  CORS_ORIGIN: Joi.string().required().description('Allowed CORS origin'),
  LOG_LEVEL: Joi.string().valid('error', 'warn', 'info', 'http', 'debug').default('info')
}).unknown(true)

const { error, value: env } = schema.validate(process.env)

if (error) {
  console.error(`\n❌ Config validation error: ${error.message}\n`)
  console.error('Please check your .env file against .env.example\n')
  process.exit(1)
}

const config = {
  app: {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    isDev: env.NODE_ENV === 'development',
    isProd: env.NODE_ENV === 'production',
    corsOrigin: env.CORS_ORIGIN
  },
  db: {
    uri: env.MONGODB_URI
  },
  redis: {
    url: env.REDIS_URL
  },
  jwt: {
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
    refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN
  },
  whatsapp: {
    appSecret: env.META_APP_SECRET,
    apiVersion: 'v18.0',
    baseUrl: 'https://graph.facebook.com'
  },
  logging: {
    level: env.LOG_LEVEL
  }
}

module.exports = config
