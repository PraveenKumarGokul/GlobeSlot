import api from './api.js'

export const paymentService = {
  createPaymentIntent: (data) => api.post('/payments/intent', data),
  getPaymentHistory: (params) => api.get('/payments/history', { params }),
  verifyPayment: (data) => api.post('/payments/verify', data)
}

export default paymentService
