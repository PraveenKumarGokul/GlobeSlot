import api from './api.js'

export const subscriptionService = {
  getAdminSubscriptions: (params) => api.get('/admin/subscriptions', { params }),
  getAdminSubscriptionSummary: (params) => api.get('/admin/subscriptions/summary', { params }),
  getAdminSubscriptionById: (id) => api.get(`/admin/subscriptions/${id}`),
  requestPlanChange: (id, data) => api.post(`/admin/subscriptions/${id}/request-plan-change`, data),
  getSuperAdminSubscriptions: (params) => api.get('/super-admin/subscription-management', { params }),
  getSuperAdminSubscriptionById: (id) => api.get(`/super-admin/subscription-management/${id}`)
}

export default subscriptionService
