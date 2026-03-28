import http from './http'

export const menuApi = {
  getItems: () => http.get('/menu/items'),
  createItem: (data) => http.post('/menu/items', data),
  updateItem: (id, data) => http.patch(`/menu/items/${id}`, data),
  deleteItem: (id) => http.delete(`/menu/items/${id}`),

  getCategories: () => http.get('/menu/categories'),
  createCategory: (data) => http.post('/menu/categories', data),
  updateCategory: (id, data) => http.patch(`/menu/categories/${id}`, data),
  deleteCategory: (id) => http.delete(`/menu/categories/${id}`)
}
