import api from './api.js'

export const serviceService = {
  getAll: (params) => api.get('/services', { params }),
  getById: (id) => api.get(`/services/${id}`),
  updateStatus: (id, isActive) => api.patch(`/services/${id}/status`, { isActive })
}

export default serviceService
