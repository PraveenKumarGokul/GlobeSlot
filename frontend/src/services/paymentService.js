import api from './api.js'

export const paymentService = {
  getPlans: () => api.get('/billing/plans'),
  createCheckout: (data) => api.post('/billing/checkout', data),
  getPaymentHistory: (params) => api.get('/payments/history', { params }),
  verifyPayment: (data) => api.post('/billing/verify', data)
}

export default paymentService
