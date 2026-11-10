import api from './api.js'

export const serviceService = {
  getAll: (params) => api.get('/services', { params }),
  create: (data) => api.post('/services', data),
  getById: (id) => api.get(`/services/${id}`),
  update: (id, data) => api.put(`/services/${id}`, data),
  updateStatus: (id, isActive) => api.patch(`/services/${id}/status`, { isActive }),
  remove: (id) => api.delete(`/services/${id}`)
}

export default serviceService
