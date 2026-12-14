import { apiClient } from './apiClient'

const unwrapList = response => Array.isArray(response)
  ? response
  : response?.content ?? response?.data ?? response?.notifications ?? response?.items ?? []

const typeMap = {
  LOW_STOCK: 'stock',
  LOW_STOCK_DETECTED: 'stock',
  ORDER_CREATED: 'pedido',
  ORDER_STATUS_CHANGED: 'pedido',
  PAYMENT_APPROVED: 'pago',
  PAYMENT_REJECTED: 'pago',
  PAYMENT_REFUND_PENDING: 'pago',
  SHIPMENT_CREATED: 'envio',
  SHIPMENT_DELIVERED: 'envio',
  'LOW.STOCK.DETECTED': 'stock',
  'ORDER.CREATED': 'pedido',
  'ORDER.STATUS.CHANGED': 'pedido',
  'PAYMENT.APPROVED': 'pago',
  'PAYMENT.REJECTED': 'pago',
  'PAYMENT.REFUND.PENDING': 'pago',
  'SHIPMENT.CREATED': 'envio',
  'SHIPMENT.DELIVERED': 'envio',
}

export function normalizeNotification(raw = {}) {
  const rawType = String(raw.type ?? 'INFO').toUpperCase()
  const createdAt = raw.createdAt ?? raw.date ?? new Date().toISOString()

  return {
    ...raw,
    id: String(raw.id ?? raw.notificationId ?? ''),
    type: typeMap[rawType] ?? rawType.toLowerCase(),
    rawType,
    title: raw.title ?? 'Notificación',
    message: raw.message ?? '',
    read: raw.read ?? raw.leida ?? false,
    date: String(createdAt).slice(0, 10),
    createdAt,
    targetRole: raw.targetRole ?? null,
    targetUserId: raw.targetUserId ?? null,
    sourceService: raw.sourceService ?? null,
    entityId: raw.entityId ?? null,
    metadata: raw.metadata ?? {},
  }
}

export const notificationService = {
  async listNotifications() {
    const response = await apiClient.request('/api/notifications')
    return unwrapList(response).map(normalizeNotification)
  },

  async listAllNotificationsForAdmin() {
    const response = await apiClient.request('/api/notifications/admin/all')
    return unwrapList(response).map(normalizeNotification)
  },

  async listUnreadNotifications() {
    const response = await apiClient.request('/api/notifications/unread')
    return unwrapList(response).map(normalizeNotification)
  },

  async countUnreadNotifications() {
    const response = await apiClient.request('/api/notifications/unread/count')
    return Number(response?.count ?? response?.data?.count ?? 0)
  },

  async markAsRead(id) {
    const response = await apiClient.request(`/api/notifications/${id}/read`, {
      method: 'PATCH',
    })
    return normalizeNotification(response?.data ?? response)
  },

  async markAllAsRead() {
    const response = await apiClient.request('/api/notifications/read-all', {
      method: 'PATCH',
    })
    return unwrapList(response).map(normalizeNotification)
  },
}
