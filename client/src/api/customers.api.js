import http from './http'

export const customersApi = {
  getCustomers: (params) => http.get('/customers', { params }),
  getCustomerById: (id) => http.get(`/customers/${id}`)
}
