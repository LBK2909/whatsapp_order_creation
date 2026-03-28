import http from './http'

export const tenantApi = {
  getSettings: () => http.get('/tenant/settings'),
  updateSettings: (data) => http.patch('/tenant/settings', data)
}
