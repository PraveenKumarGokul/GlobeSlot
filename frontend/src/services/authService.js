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

export const addressService = {
  getAddresses: () => api.get('/customer/addresses'),
  addAddress: (data) => api.post('/customer/addresses', data),
  updateAddress: (id, data) => api.put(`/customer/addresses/${id}`, data),
  setDefaultAddress: (id) => api.patch(`/customer/addresses/${id}/default`),
  deleteAddress: (id) => api.delete(`/customer/addresses/${id}`)
}

export const settingsService = {
  getSettings: () => api.get('/customer/settings'),
  updateSettings: (data) => api.put('/customer/settings', data),
  changePassword: (data) => api.post('/customer/change-password', data),
  deactivateAccount: (data) => api.post('/customer/deactivate', data),
  deleteAccount: (data) => api.post('/customer/delete-account', data)
}

export const ticketService = {
  getTickets: () => api.get('/customer/tickets'),
  getTicketById: (ticketId) => api.get(`/customer/tickets/${ticketId}`),
  createTicket: (data) => api.post('/customer/tickets', data),
  replyTicket: (ticketId, data) => api.post(`/customer/tickets/${ticketId}/reply`, data)
}

export default authService
