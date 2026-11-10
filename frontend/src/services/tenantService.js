import api from './api.js'

export const tenantService = {
  getAll: (params) => api.get('/tenants', { params }),
  getById: (id) => api.get(`/tenants/${id}`),
  getCurrent: () => api.get('/tenant'),
  updateCurrent: (data) => api.put('/tenant', data),
  getCustomers: (params) => api.get('/customers', { params }),
  getBilling: () => api.get('/billing'),
  create: (data) => api.post('/tenants', data),
  update: (id, data) => api.put(`/tenants/${id}`, data),
  getRequests: (params) => api.get('/tenant-requests', { params }),
  approveRequest: (id) => api.post(`/tenant-requests/${id}/approve`),
  rejectRequest: (id, data) => api.post(`/tenant-requests/${id}/reject`, data),
  getSuperAdminDashboard: (params) => api.get('/super-admin/dashboard', { params }),
  updateDashboardTenantStatus: (id, status) => api.patch(`/super-admin/dashboard/tenants/${id}/status`, { status }),
  approveDashboardTenant: (id) => api.post(`/super-admin/dashboard/tenants/${id}/approve`),
  rejectDashboardTenant: (id, data) => api.post(`/super-admin/dashboard/tenants/${id}/reject`, data)
}

export default tenantService
