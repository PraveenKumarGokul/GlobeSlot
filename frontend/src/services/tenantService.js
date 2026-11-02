import api from './api.js'

export const tenantService = {
  getAll: (params) => api.get('/tenants', { params }),
  getById: (id) => api.get(`/tenants/${id}`),
  getCurrent: () => api.get('/tenant'),
  getBilling: () => api.get('/billing'),
  create: (data) => api.post('/tenants', data),
  update: (id, data) => api.put(`/tenants/${id}`, data)
}

export default tenantService
