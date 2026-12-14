const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export function getToken() {
  return localStorage.getItem('smartlogix_token')
}

export async function apiRequest(path, options = {}) {
  const token = getToken()

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    const message = typeof data === 'object'
      ? (data.message || data.error || 'Error en la solicitud')
      : (data || 'Error en la solicitud')

    throw new Error(message)
  }

  return data
}

export const authApi = {
  login: body => apiRequest('/api/users/login', {
    method: 'POST',
    body: JSON.stringify(body),
  }),

  register: body => apiRequest('/api/users/register', {
    method: 'POST',
    body: JSON.stringify(body),
  }),

  registerAdmin: body => apiRequest('/api/users/register-admin', {
    method: 'POST',
    body: JSON.stringify(body),
  }),

  me: () => apiRequest('/api/users/me'),

  logout: () => apiRequest('/api/users/logout', {
    method: 'POST',
  }),
}

export const productApi = {
  list: () => apiRequest('/api/inventory/products'),
  getById: id => apiRequest(`/api/inventory/products/${id}`),

  create: body => apiRequest('/api/inventory/products', {
    method: 'POST',
    body: JSON.stringify(body),
  }),

  update: (id, body) => apiRequest(`/api/inventory/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  }),

  deactivate: id => apiRequest(`/api/inventory/products/${id}/deactivate`, {
    method: 'PATCH',
  }),

  addStock: (id, quantity) => apiRequest(`/api/inventory/products/${id}/add?quantity=${quantity}`, {
    method: 'PATCH',
  }),

  discountStock: (id, quantity) => apiRequest(`/api/inventory/products/${id}/discount?quantity=${quantity}`, {
    method: 'PATCH',
  }),

  lowStock: () => apiRequest('/api/inventory/products/low-stock'),
}

export const orderApi = {
  create: ({ productId, quantity, approved = true }) => apiRequest('/api/orders', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity, approved }),
  }),

  list: () => apiRequest('/api/orders'),
  getById: id => apiRequest(`/api/orders/${id}`),

  updateStatus: (id, status) => apiRequest(`/api/orders/${id}/status?status=${status}`, {
    method: 'PATCH',
  }),
}

export const paymentApi = {
  list: () => apiRequest('/api/payments'),
  getById: id => apiRequest(`/api/payments/${id}`),
  getByOrderId: orderId => apiRequest(`/api/payments/order/${orderId}`),
}

export const shipmentApi = {
  list: () => apiRequest('/api/shipments'),
  getById: id => apiRequest(`/api/shipments/${id}`),
  getByOrderId: orderId => apiRequest(`/api/shipments/order/${orderId}`),
  getByUserId: userId => apiRequest(`/api/shipments/user/${userId}`),

  updateStatus: (id, status) => apiRequest(`/api/shipments/${id}/status?status=${status}`, {
    method: 'PATCH',
  }),
}

export const notificationApi = {
  list: () => apiRequest('/api/notifications'),
  unread: () => apiRequest('/api/notifications/unread'),

  markAsRead: id => apiRequest(`/api/notifications/${id}/read`, {
    method: 'PATCH',
  }),
}

export const checkoutApi = {
  createOrder: ({ productId, quantity, approved = true }) => orderApi.create({
    productId,
    quantity,
    approved,
  }),
}