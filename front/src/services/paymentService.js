import { apiClient } from './apiClient'

export const paymentService = {
  async createPayment(payload) {
    return apiClient.request('/api/payments/process', {
      method: 'POST',
      body: {
        orderId: payload.orderId,
        userId: payload.userId,
        total: payload.total ?? payload.amount,
        approved: payload.approved ?? true,
      },
    })
  },

  async getPaymentStatus(id) {
    return apiClient.requestFirst([`/api/payments/${id}`, `/api/payments/${id}/status`])
  },
}
