import { apiClient } from './apiClient'
import { normalizeOrder } from './normalizers'

const unwrapList = response => Array.isArray(response)
  ? response
  : response?.content ?? response?.data ?? response?.orders ?? response?.items ?? []

const STATUS_TO_API = {
  pendiente: 'CREATED',
  pagado: 'PAID',
  preparando: 'SHIPMENT_CREATED',
  enviado: 'SHIPPED',
  entregado: 'DELIVERED',
  cancelado: 'CANCELLED',
}

export const orderService = {
  async listOrders() {
    const response = await apiClient.request('/api/orders')
    return unwrapList(response).map(normalizeOrder)
  },

  async listOrdersByUser() {
    const response = await apiClient.request('/api/orders')
    return unwrapList(response).map(normalizeOrder)
  },

  async getOrderById(id) {
    const response = await apiClient.request(`/api/orders/${id}`)
    return normalizeOrder(response?.data ?? response)
  },

  async createOrder(payload) {
    const items = Array.isArray(payload.items)
      ? payload.items
          .map(item => ({
            productId: item.productId ?? item.product?.id,
            quantity: Number(item.quantity ?? 1),
          }))
          .filter(item => item.productId && item.quantity > 0)
      : []

    const body = items.length > 0
      ? {
          items,
          approved: payload.approved ?? true,
          customer: payload.customer,
          address: payload.address,
          addressId: payload.addressId,
          paymentMethod: payload.paymentMethod,
          shippingCost: Number(payload.shippingCost ?? payload.shipping ?? 0),
        }
      : {
          productId: payload.productId,
          quantity: Number(payload.quantity ?? 1),
          approved: payload.approved ?? true,
          customer: payload.customer,
          address: payload.address,
          addressId: payload.addressId,
          paymentMethod: payload.paymentMethod,
          shippingCost: Number(payload.shippingCost ?? payload.shipping ?? 0),
        }

    const response = await apiClient.request('/api/orders', {
      method: 'POST',
      body,
    })
    return normalizeOrder(response?.data ?? response)
  },

  async updateStatus(id, status) {
    const apiStatus = STATUS_TO_API[status] ?? String(status || '').toUpperCase()
    const response = await apiClient.request(`/api/orders/${id}/status?status=${encodeURIComponent(apiStatus)}`, {
      method: 'PATCH',
    })
    return normalizeOrder(response?.data ?? response)
  },
}
