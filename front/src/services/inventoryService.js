import { apiClient } from './apiClient'
import { normalizeCategory, normalizeProduct } from './normalizers'

const unwrapList = response => Array.isArray(response)
  ? response
  : response?.content ?? response?.data ?? response?.products ?? response?.categories ?? response?.items ?? []

export const inventoryService = {
  async listProducts() {
    const response = await apiClient.request('/api/inventory/products', { auth: false })
    return unwrapList(response).map(normalizeProduct)
  },


  async listCategories() {
    const response = await apiClient.request('/api/inventory/categories', { auth: false })
    return unwrapList(response).map(normalizeCategory)
  },

  async createCategory(category) {
    const response = await apiClient.request('/api/inventory/categories', {
      method: 'POST',
      body: category,
    })
    return normalizeCategory(response?.data ?? response)
  },

  async updateCategory(id, category) {
    const response = await apiClient.request(`/api/inventory/categories/${id}`, {
      method: 'PUT',
      body: category,
    })
    return normalizeCategory(response?.data ?? response)
  },
  async getProductById(id) {
    const response = await apiClient.request(`/api/inventory/products/${id}`, { auth: false })
    return normalizeProduct(response?.data ?? response)
  },

  async createProduct(product) {
    const response = await apiClient.request('/api/inventory/products', {
      method: 'POST',
      body: product,
    })
    return normalizeProduct(response?.data ?? response)
  },

  async updateProduct(id, product) {
    const response = await apiClient.request(`/api/inventory/products/${id}`, {
      method: 'PUT',
      body: product,
    })
    return normalizeProduct(response?.data ?? response)
  },

  async deactivateProduct(id) {
    const response = await apiClient.request(`/api/inventory/products/${id}/deactivate`, {
      method: 'PATCH',
    })
    return normalizeProduct(response?.data ?? response)
  },

  async adjustStock(productId, quantity) {
    const value = Number(quantity)
    const action = value >= 0 ? 'add' : 'discount'
    const response = await apiClient.request(`/api/inventory/products/${productId}/${action}?quantity=${Math.abs(value)}`, {
      method: 'PATCH',
    })
    return normalizeProduct(response?.data ?? response)
  },

  async listLowStock() {
    const response = await apiClient.request('/api/inventory/products/low-stock')
    return unwrapList(response).map(normalizeProduct)
  },
}
