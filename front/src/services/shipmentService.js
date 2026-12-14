import { apiClient } from './apiClient'
import { normalizeShipment } from './normalizers'

const unwrapList = response => Array.isArray(response)
  ? response
  : response?.content ?? response?.data ?? response?.shipments ?? response?.items ?? []

const STATUS_TO_API = {
  pendiente: 'CREATED',
  preparando: 'PREPARING',
  enviado: 'SHIPPED',
  entregado: 'DELIVERED',
}

export const shipmentService = {
  async listShipments() {
    const response = await apiClient.request('/api/shipments')
    return unwrapList(response).map(normalizeShipment)
  },

  async getShipmentByOrderId(orderId) {
    const response = await apiClient.requestFirst([
      `/api/shipments/order/${orderId}`,
      `/api/shipments/orders/${orderId}`,
      `/api/shipments?orderId=${encodeURIComponent(orderId)}`,
    ])
    const data = Array.isArray(response) ? response[0] : response?.data ?? response
    return normalizeShipment(data)
  },

  async updateStatus(id, status) {
    const apiStatus = STATUS_TO_API[status] ?? String(status || '').toUpperCase()
    const response = await apiClient.request(`/api/shipments/${id}/status?status=${encodeURIComponent(apiStatus)}`, {
      method: 'PATCH',
    })
    return normalizeShipment(response?.data ?? response)
  },
}
