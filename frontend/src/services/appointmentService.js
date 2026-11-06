import api from './api.js'

export const appointmentService = {
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  updateStatus: (id, status) => api.patch(`/appointments/${id}/status`, { status }),
  assignStaff: (id, staffProfileId) => api.patch(`/appointments/${id}/staff`, { staffProfileId }),
  cancel: (id) => api.delete(`/appointments/${id}`),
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
  updateCustomerAppointmentStatus: (id, status, extra = {}) => api.patch(`/customer/appointments/${id}/status`, { status, ...extra })
}

export default appointmentService
