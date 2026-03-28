import http from './http'

export const authApi = {
  register: (data) => http.post('/auth/register', data),
  login: (credentials) => http.post('/auth/login', credentials),
  logout: () => http.post('/auth/logout'),
  refresh: () => http.post('/auth/refresh')
}
