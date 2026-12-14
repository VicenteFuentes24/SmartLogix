import { apiClient } from './apiClient'

const unwrapList = response => Array.isArray(response)
  ? response
  : response?.content ?? response?.data ?? response?.addresses ?? response?.items ?? []

export function normalizeAddress(raw = {}, index = 0) {
  return {
    ...raw,
    id: String(raw.id ?? raw.addressId ?? `direccion-${index + 1}`),
    alias: raw.alias ?? raw.name ?? `Direccion ${index + 1}`,
    region: raw.region ?? raw.addressRegion ?? '',
    comuna: raw.comuna ?? raw.addressComuna ?? '',
    calle: raw.calle ?? raw.street ?? raw.addressCalle ?? '',
    numero: raw.numero ?? raw.number ?? raw.addressNumero ?? '',
    detalle: raw.detalle ?? raw.detail ?? raw.addressDetalle ?? '',
    defaultAddress: Boolean(raw.defaultAddress ?? raw.principal ?? raw.isDefault),
  }
}

function toRequest(address = {}) {
  return {
    alias: String(address.alias || '').trim() || 'Direccion',
    region: String(address.region || '').trim(),
    comuna: String(address.comuna || '').trim(),
    calle: String(address.calle || '').trim(),
    numero: String(address.numero || '').trim(),
    detalle: String(address.detalle || '').trim() || null,
    defaultAddress: Boolean(address.defaultAddress),
  }
}

export const addressService = {
  async listMyAddresses() {
    const response = await apiClient.request('/api/users/me/addresses')
    return unwrapList(response).map(normalizeAddress)
  },

  async createAddress(address) {
    const response = await apiClient.request('/api/users/me/addresses', {
      method: 'POST',
      body: toRequest(address),
    })
    return normalizeAddress(response?.data ?? response)
  },

  async updateAddress(id, address) {
    const response = await apiClient.request(`/api/users/me/addresses/${id}`, {
      method: 'PUT',
      body: toRequest(address),
    })
    return normalizeAddress(response?.data ?? response)
  },

  async deleteAddress(id) {
    await apiClient.request(`/api/users/me/addresses/${id}`, {
      method: 'DELETE',
    })
  },

  async setDefaultAddress(id) {
    const response = await apiClient.request(`/api/users/me/addresses/${id}/default`, {
      method: 'PATCH',
    })
    return normalizeAddress(response?.data ?? response)
  },
}
