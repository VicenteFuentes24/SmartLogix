const STORAGE_KEY = 'smartlogix-session'

function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map(char => `%${(`00${char.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

function normalizeRole(role) {
  if (!role) return 'CLIENTE'
  const clean = String(role).replace('ROLE_', '').toUpperCase()
  if (clean === 'CLIENT') return 'CLIENTE'
  if (clean === 'USER') return 'CLIENTE'
  if (clean === 'CUSTOMER') return 'CLIENTE'
  return clean
}

export class SessionManager {
  static instance = null

  constructor() {
    if (SessionManager.instance) {
      throw new Error('Ya existe una instancia. Usa SessionManager.getInstance()')
    }
    this.session = this.loadFromStorage()
  }

  static getInstance() {
    if (SessionManager.instance === null) {
      SessionManager.instance = new SessionManager()
    }
    return SessionManager.instance
  }

  loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : { token: null, user: null }
    } catch {
      return { token: null, user: null }
    }
  }

  saveSession({ token, user }) {
    const payload = decodeJwtPayload(token)
    const explicitUserRole = user?.rol ?? user?.role
    const tokenRole = payload?.rol ?? payload?.role ?? payload?.authorities?.[0]
    const normalizedUser = {
      id: user?.id ?? user?.userId ?? payload?.userId ?? payload?.id ?? payload?.sub ?? null,
      nombre: user?.nombre ?? user?.name ?? user?.firstName ?? payload?.nombre ?? payload?.name ?? 'Usuario',
      apellido: user?.apellido ?? user?.lastname ?? user?.lastName ?? payload?.apellido ?? payload?.lastname ?? '',
      email: user?.email ?? payload?.email ?? payload?.sub ?? '',
      role: normalizeRole(tokenRole ?? explicitUserRole),
      active: user?.active ?? user?.enabled ?? true,
      phone: user?.phone ?? user?.telefono ?? '',
      address: user?.address ?? user?.direccion ?? '',
    }

    this.session = { token: token ?? null, user: normalizedUser }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.session))
    return this.session
  }

  setUser(user) {
    this.session = { ...this.session, user: { ...this.session.user, ...user } }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.session))
    return this.session.user
  }

  getSession() {
    return this.session
  }

  getToken() {
    return this.session?.token ?? null
  }

  getUser() {
    return this.session?.user ?? null
  }

  isAuthenticated() {
    return Boolean(this.getToken() && this.getUser())
  }

  getAuthHeaders() {
    const token = this.getToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  clearSession() {
    this.session = { token: null, user: null }
    localStorage.removeItem(STORAGE_KEY)
  }
}

export const sessionManager = SessionManager.getInstance()
