import api from './api.js'

export const branchService = {
  getAll: (params) => api.get('/branches', { params }),
  getById: (id) => api.get(`/branches/${id}`)
}

export default branchService
