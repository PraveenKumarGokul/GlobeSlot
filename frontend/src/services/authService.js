import api from './api.js'

export const authService = {
  login: (payload) => api.post('/auth/login', payload),
  register: (payload) => api.post('/auth/register', payload),
  sync: (payload) => api.post('/auth/sync', payload),
  me: () => api.get('/auth/me'),
  getConfig: () => api.get('/auth/config'),
  getAdmins: () => api.get('/auth/admins'),
  createAdmin: (payload) => api.post('/auth/admin', payload),
  updateAdminStatus: (id, payload) => api.patch(`/auth/admin/${id}/status`, payload),
  deleteAdmin: (id) => api.delete(`/auth/admin/${id}`)
}

export default authService
