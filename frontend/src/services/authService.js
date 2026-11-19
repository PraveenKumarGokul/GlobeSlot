import api from './api.js'

export const authService = {
  login: (payload) => api.post('/auth/login', payload),
  register: (payload) => api.post('/auth/register', payload),
  sync: (payload) => api.post('/auth/sync', payload),
  me: () => api.get('/auth/me'),
  updateCustomerProfile: (payload) => api.put('/auth/profile', payload),
  updateCurrentProfile: (payload) => api.put('/auth/profile', payload),
  getConfig: () => api.get('/auth/config'),
  getSignupOptions: () => api.get('/auth/signup-options'),
  getPlatformBranding: () => api.get('/auth/branding'),
  getAdmins: () => api.get('/super-admin/admins'),
  getAdminById: (id) => api.get(`/super-admin/admins/${id}`),
  createAdmin: (payload) => api.post('/super-admin/admins', payload),
  updateAdmin: (id, payload) => api.put(`/super-admin/admins/${id}`, payload),
  updateAdminStatus: (id, payload) => api.patch(`/super-admin/admins/${id}/status`, payload),
  reassignTenants: (id, assignedTenants) => api.put(`/super-admin/admins/${id}/tenants`, { assignedTenants }),
  updateAdminPermissions: (id, permissions) => api.put(`/super-admin/admins/${id}/permissions`, { permissions }),
  resetAdminPassword: (id, password) => api.post(`/super-admin/admins/${id}/reset-password`, { password }),
  deleteAdmin: (id) => api.delete(`/super-admin/admins/${id}`),
  getAdminUsers: (params) => api.get('/admin/users', { params }),
  createAdminUser: (payload) => api.post('/admin/users', payload),
  getAdminUserById: (id) => api.get(`/admin/users/${id}`),
  updateAdminUser: (id, payload) => api.put(`/admin/users/${id}`, payload),
  updateAdminUserStatus: (id, payload) => api.patch(`/admin/users/${id}/status`, payload),
  deleteAdminUser: (id) => api.delete(`/admin/users/${id}`),
  getAdminRolesPermissions: (params) => api.get('/admin/roles-permissions/overview', { params }),
  getAdminRoleDetails: (id) => api.get(`/admin/roles-permissions/roles/${id}`),
  getAdminPermissionModules: () => api.get('/admin/roles-permissions/modules'),
  getUsers: (params) => api.get('/super-admin/users', { params }),
  getUserById: (id) => api.get(`/super-admin/users/${id}`),
  createUser: (payload) => api.post('/super-admin/users', payload),
  updateUser: (id, payload) => api.put(`/super-admin/users/${id}`, payload),
  updateUserRole: (id, role) => api.put(`/super-admin/users/${id}/role`, { role }),
  updateUserTenant: (id, payload) => api.put(`/super-admin/users/${id}/tenant`, payload),
  updateUserStatus: (id, payload) => api.patch(`/super-admin/users/${id}/status`, payload),
  deleteUser: (id) => api.delete(`/super-admin/users/${id}`),
  getUsersMeta: () => api.get('/super-admin/users/meta'),
  getRoles: () => api.get('/super-admin/users/roles'),
  createRole: (payload) => api.post('/super-admin/users/roles', payload),
  updateRole: (id, payload) => api.put(`/super-admin/users/roles/${id}`, payload),
  deleteRole: (id) => api.delete(`/super-admin/users/roles/${id}`),
  getProfile: () => api.get('/super-admin/profile'),
  updateProfile: (payload) => api.put('/super-admin/profile', payload),
  endAdminSession: (sessionId) => api.delete(`/super-admin/profile/sessions/${sessionId}`),
  changePassword: (payload) => api.post('/super-admin/profile/change-password', payload),
  getPlatformSettings: () => api.get('/super-admin/settings'),
  updatePlatformSettings: (payload) => api.put('/super-admin/settings', payload),
  resetPlatformSettings: () => api.post('/super-admin/settings/reset'),
  purgeCache: () => api.post('/super-admin/settings/purge-cache')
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
