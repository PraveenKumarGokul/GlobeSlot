import api from './api.js'

export const paymentService = {
  getPlans: () => api.get('/billing/plans'),
  createCheckout: (data) => api.post('/billing/checkout', data),
  cancelCheckout: (orderId) => api.post(`/billing/checkout/${encodeURIComponent(orderId)}/cancel`),
  getPaymentHistory: (params) => api.get('/payments/history', { params }),
  createRazorpayOrder: (data) => api.post('/customer/payments/create-order', data),
  verifyRazorpayPayment: (data) => api.post('/customer/payments/verify', data),
  getCustomerPaymentById: (id) => api.get(`/customer/payments/${id}`),
  retryPayment: (data) => api.post('/customer/payments/retry', data),
  verifyPayment: (data) => api.post('/billing/verify', data),
  getSavedPaymentMethods: () => api.get('/customer/payment-methods'),
  addPaymentMethod: (data) => api.post('/customer/payment-methods', data),
  updatePaymentMethod: (id, data) => api.put(`/customer/payment-methods/${id}`, data),
  setDefaultPaymentMethod: (id) => api.patch(`/customer/payment-methods/${id}/default`),
  removePaymentMethod: (id) => api.delete(`/customer/payment-methods/${id}`),
  getGatewayConfig: () => api.get('/billing/plans')
}

export default paymentService
