import api from './api.js'

export const appointmentService = {
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  updateStatus: (id, status) => api.patch(`/appointments/${id}/status`, { status }),
  assignStaff: (id, staffProfileId) => api.patch(`/appointments/${id}/staff`, { staffProfileId }),
  cancel: (id) => api.delete(`/appointments/${id}`)
}

export default appointmentService
