import api from './api.js'

export const appointmentService = {
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  updateStatus: (id, status) => api.patch(`/appointments/${id}/status`, { status }),
  cancel: (id) => api.delete(`/appointments/${id}`),
  cancelTenant: (id, reason) => api.post(`/appointments/${id}/cancel`, { reason }),
  rescheduleTenant: (id, data) => api.patch(`/appointments/${id}/reschedule`, data),
  getReport: (days = 30) => api.get('/reports/appointments', { params: { days } }),
  assignStaff: (id, staffProfileId) => api.patch(`/appointments/${id}/staff`, { staffProfileId }),
  assignBranch: (id, branchId) => api.patch(`/appointments/${id}/branch`, { branchId }),
  getStaffAppointments: (params) => api.get('/staff/appointments', { params }),
  getStaffAppointmentById: (id) => api.get(`/staff/appointments/${id}`),
  updateStaffAppointment: (id, data) => api.put(`/staff/appointments/${id}`, data),
  updateStaffAppointmentStatus: (id, status, extra = {}) => api.patch(`/staff/appointments/${id}/status`, { status, ...extra }),
  rescheduleStaffAppointment: (id, data) => api.post(`/staff/appointments/${id}/reschedule`, data),
  cancelStaffAppointment: (id, reason) => api.post(`/staff/appointments/${id}/cancel`, { reason }),
  getCategories: (params) => api.get('/customer/categories', { params }),
  getProviders: (params) => api.get('/customer/providers', { params }),
  getServices: (params) => api.get('/customer/services', { params }),
  getStaff: (params) => api.get('/customer/staff', { params }),
  getAvailableDates: (params) => api.get('/customer/availability/dates', { params }),
  getAvailableSlots: (params) => api.get('/customer/availability/slots', { params }),
  createBooking: (data) => api.post('/customer/appointments', data),
  getCustomerAppointments: (params) => api.get('/customer/appointments', { params }),
  getCustomerAppointmentById: (id) => api.get(`/customer/appointments/${id}`),
  getCustomerDashboard: (params) => api.get('/customer/dashboard', { params }),
  rescheduleCustomerAppointment: (id, data) => api.put(`/customer/appointments/${id}`, data),
  cancelCustomerAppointment: (id, data) => api.post(`/customer/appointments/${id}/cancel`, data),
  updateCustomerAppointmentStatus: (id, status, extra = {}) => api.patch(`/customer/appointments/${id}/status`, { status, ...extra }),
  getAdminAppointments: (params) => api.get('/admin/appointments', { params }),
  getAdminAppointmentStats: (params) => api.get('/admin/appointments/stats', { params }),
  getAdminAppointmentById: (id) => api.get(`/admin/appointments/${id}`)
}

export default appointmentService
