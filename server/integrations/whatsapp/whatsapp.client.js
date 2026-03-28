const axios = require('axios')
const config = require('../../config')
const logger = require('../../utils/logger')
const { maskToken } = require('../../utils/mask')

/**
 * Create a configured Axios instance for a tenant's WhatsApp Cloud API calls.
 *
 * @param {string} accessToken - Meta system user token
 * @returns {import('axios').AxiosInstance}
 */
function createWhatsAppClient(accessToken) {
  const instance = axios.create({
    baseURL: `${config.whatsapp.baseUrl}/${config.whatsapp.apiVersion}`,
    timeout: 15000,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  })

  instance.interceptors.request.use((reqConfig) => {
    logger.debug('WhatsApp API request', {
      method: reqConfig.method?.toUpperCase(),
      url: reqConfig.url,
      token: maskToken(accessToken)
    })
    return reqConfig
  })

  instance.interceptors.response.use(
    (response) => {
      logger.debug('WhatsApp API response', {
        status: response.status,
        url: response.config.url
      })
      return response
    },
    (error) => {
      logger.error('WhatsApp API error', {
        status: error.response?.status,
        url: error.config?.url,
        data: error.response?.data
      })
      return Promise.reject(error)
    }
  )

  return instance
}

module.exports = { createWhatsAppClient }
