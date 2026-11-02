import api from './api.js'

export const branchService = {
  getAll: (params) => api.get('/branches', { params }),
  getById: (id) => api.get(`/branches/${id}`),
  saveHours: (id, hours) => api.put(`/branches/${id}/hours`, { hours }),
  addClosure: (id, closure) => api.post(`/branches/${id}/closures`, closure),
  removeClosure: (branchId, closureId) => api.delete(`/branches/${branchId}/closures/${closureId}`)
}

export default branchService
