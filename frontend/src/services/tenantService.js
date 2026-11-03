import api from './api.js'

export const tenantService = {
  getAll: (params) => api.get('/tenants', { params }),
  getById: (id) => api.get(`/tenants/${id}`),
  getCurrent: () => api.get('/tenant'),
  getBilling: () => api.get('/billing'),
  create: (data) => api.post('/tenants', data),
  update: (id, data) => api.put(`/tenants/${id}`, data),
  getRequests: (params) => api.get('/tenant-requests', { params }),
  approveRequest: (id) => api.post(`/tenant-requests/${id}/approve`),
  rejectRequest: (id, data) => api.post(`/tenant-requests/${id}/reject`, data)
}

export default tenantService
