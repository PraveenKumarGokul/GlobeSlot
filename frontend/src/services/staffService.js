import api from './api.js'
export const staffService = {
  getAll: (params) => api.get('/staff', { params }),
  getById: (id) => api.get(`/staff/${id}`),
  updateServices: (id, serviceIds) => api.put(`/staff/${id}/services`, { serviceIds })
}
export default staffService
