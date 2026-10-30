import api from './api.js'

export const authService = {
  login: (payload) => api.post('/auth/login', payload),
  register: (payload) => api.post('/auth/register', payload),
  sync: (payload) => api.post('/auth/sync', payload),
  me: () => api.get('/auth/me'),
  getConfig: () => api.get('/auth/config')
}

export default authService
