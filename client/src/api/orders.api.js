import http from './http'

export const ordersApi = {
  getOrders: (params) => http.get('/orders', { params }),
  getOrderById: (id) => http.get(`/orders/${id}`),
  getStats: () => http.get('/orders/stats'),
  updateStatus: (id, status) => http.patch(`/orders/${id}/status`, { status }),
  cancelOrder: (id, cancelReason) => http.patch(`/orders/${id}/cancel`, { cancelReason })
}
