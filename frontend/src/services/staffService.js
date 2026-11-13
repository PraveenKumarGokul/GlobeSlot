import api from './api.js'

export const staffService = {
  getAll: (params) => api.get('/staff', { params }),
  getById: (id) => api.get(`/staff/${id}`),
  create: (data) => api.post('/staff', data),
  update: (id, data) => api.put(`/staff/${id}`, data),
  setActive: (id, isActive) => api.patch(`/staff/${id}/status`, { isActive }),
  remove: (id) => api.delete(`/staff/${id}`),
  updateServices: (id, serviceIds) => api.put(`/staff/${id}/services`, { serviceIds }),
  getAppointments: (params) => api.get('/staff/appointments', { params }),
  getAppointmentById: (id) => api.get(`/staff/appointments/${id}`),
  updateAppointment: (id, data) => api.put(`/staff/appointments/${id}`, data),
  updateAppointmentStatus: (id, status, extra = {}) => api.patch(`/staff/appointments/${id}/status`, { status, ...extra }),
  rescheduleAppointment: (id, data) => api.post(`/staff/appointments/${id}/reschedule`, data),
  cancelAppointment: (id, reason) => api.post(`/staff/appointments/${id}/cancel`, { reason }),
  getSchedule: (params) => api.get('/staff/schedule', { params }),
  updateSchedule: (schedules) => api.put('/staff/schedule', { schedules }),
  blockTime: (data) => api.post('/staff/schedule/block', data),
  getDashboardOverview: (params) => api.get('/staff/dashboard/overview', { params }),
  getLeaveRequests: (params) => api.get('/staff/leave-requests', { params }),
  getLeaveRequestById: (id) => api.get(`/staff/leave-requests/${id}`),
  applyLeave: (data) => api.post('/staff/leave-requests', data),
  withdrawLeave: (id) => api.post(`/staff/leave-requests/${id}/withdraw`),
  getAssignedServices: (params) => api.get('/staff/assigned-services', { params }),
  getAssignedServiceById: (id) => api.get(`/staff/assigned-services/${id}`),
  getPerformance: (params) => api.get('/staff/performance', { params }),
}

export default staffService
