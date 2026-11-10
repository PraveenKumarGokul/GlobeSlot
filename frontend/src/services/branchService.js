import api from './api.js'

export const branchService = {
  getAll: (params) => api.get('/branches', { params }),
  create: (data) => api.post('/branches', data),
  getById: (id) => api.get(`/branches/${id}`),
  update: (id, data) => api.put(`/branches/${id}`, data),
  updateStatus: (id, status) => api.patch(`/branches/${id}/status`, { status }),
  remove: (id) => api.delete(`/branches/${id}`),
  saveHours: (id, hours) => api.put(`/branches/${id}/hours`, { hours }),
  addClosure: (id, closure) => api.post(`/branches/${id}/closures`, closure),
  removeClosure: (branchId, closureId) => api.delete(`/branches/${branchId}/closures/${closureId}`)
}

export default branchService
