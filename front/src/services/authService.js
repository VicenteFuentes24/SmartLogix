import { apiClient } from './apiClient'
import { sessionManager } from './sessionManager'
import { normalizeUser } from './normalizers'

function pickToken(response) {
  return response?.token ?? response?.accessToken ?? response?.jwt ?? response?.data?.token ?? response?.data?.accessToken ?? null
}

function pickUser(response, email) {
  const nested = response?.user ?? response?.usuario ?? response?.data?.user ?? response?.data?.usuario ?? response?.data
  if (nested) return nested
  if (response?.id || response?.email || response?.rol || response?.role || response?.name) return response
  return { email }
}

export const authService = {
  async login({ email, password }) {
    const response = await apiClient.requestFirst(
      ['/api/users/login', '/api/users/auth/login', '/api/users/signin'],
      { method: 'POST', auth: false, body: { email, password } }
    )

    const token = pickToken(response)
    if (!token) throw new Error('No se pudo iniciar sesion correctamente. Intentalo nuevamente.')

    const user = normalizeUser(pickUser(response, email))
    sessionManager.saveSession({ token, user })
    return this.refreshProfile()
  },

  async register(payload) {
    const body = {
      name: payload.nombre ?? payload.name,
      lastname: payload.apellido ?? payload.lastname,
      email: payload.email,
      password: payload.password,
      phone: payload.phone,
    }

    const response = await apiClient.requestFirst(
      ['/api/users/register', '/api/users'],
      { method: 'POST', auth: false, body }
    )

    const token = pickToken(response)
    const user = normalizeUser(pickUser(response, payload.email))

    if (token) {
      sessionManager.saveSession({ token, user })
      return this.refreshProfile()
    }
    return user
  },

  async refreshProfile() {
    if (!sessionManager.getToken()) return null
    const currentUser = sessionManager.getUser()
    const response = await apiClient.request('/api/users/me')
    const user = normalizeUser(response?.data ?? response)

    if (currentUser?.role && user?.role && currentUser.role !== user.role) {
      sessionManager.clearSession()
      throw new Error('Tu rol cambio. Inicia sesion nuevamente para obtener un token actualizado.')
    }

    sessionManager.setUser(user)
    return sessionManager.getUser()
  },

  logout() {
    sessionManager.clearSession()
  },

  getCurrentUser() {
    return sessionManager.getUser()
  },
}
