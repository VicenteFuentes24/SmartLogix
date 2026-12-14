import { apiClient } from './apiClient'
import { normalizeUser } from './normalizers'
import { sessionManager } from './sessionManager'

const unwrapList = response => Array.isArray(response)
  ? response
  : response?.content ?? response?.data ?? response?.users ?? response?.items ?? []

export const userService = {
  async listUsers() {
    const response = await apiClient.request('/api/users')
    return unwrapList(response).map(normalizeUser)
  },

  async getUserById(id) {
    const response = await apiClient.request(`/api/users/${id}`)
    return normalizeUser(response?.data ?? response)
  },

  async toggleActive(id, active) {
    const response = await apiClient.requestFirst([`/api/users/${id}/active`, `/api/users/${id}`], {
      method: 'PATCH',
      body: { active },
    })
    return normalizeUser(response?.data ?? response)
  },

  async updateMyPhone(phone) {
    const response = await apiClient.request('/api/users/me/phone', {
      method: 'PATCH',
      body: { phone },
    })
    const user = normalizeUser(response?.data ?? response)
    sessionManager.setUser(user)
    return sessionManager.getUser()
  },
}
