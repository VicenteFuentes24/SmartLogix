import { beforeEach, describe, expect, it } from 'vitest'
import { SessionManager, sessionManager } from '../services/sessionManager'

const tokenFor = payload => {
  const body = btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `header.${body}.signature`
}

describe('SessionManager singleton', () => {
  beforeEach(() => {
    sessionManager.clearSession()
    localStorage.clear()
  })

  it('returns the singleton and prevents a second instance', () => {
    expect(SessionManager.getInstance()).toBe(sessionManager)
    expect(() => new SessionManager()).toThrow('Ya existe una instancia')
  })

  it('loads valid storage and tolerates malformed storage', () => {
    localStorage.setItem('smartlogix-session', JSON.stringify({ token: 'abc', user: { id: 1 } }))
    expect(sessionManager.loadFromStorage()).toEqual({ token: 'abc', user: { id: 1 } })
    localStorage.setItem('smartlogix-session', '{invalid')
    expect(sessionManager.loadFromStorage()).toEqual({ token: null, user: null })
    localStorage.removeItem('smartlogix-session')
    expect(sessionManager.loadFromStorage()).toEqual({ token: null, user: null })
  })

  it('builds the user from JWT claims and gives the token role precedence', () => {
    const token = tokenFor({ userId: 8, nombre: 'Token', apellido: 'User', email: 'token@example.com', role: 'ROLE_ADMIN' })
    const result = sessionManager.saveSession({
      token,
      user: { id: 2, name: 'Explicit', lastname: 'Name', role: 'CLIENT', enabled: false, telefono: '9123', direccion: 'RM' },
    })

    expect(result).toMatchObject({
      token,
      user: { id: 2, nombre: 'Explicit', apellido: 'Name', email: 'token@example.com', role: 'ADMIN', active: false, phone: '9123', address: 'RM' },
    })
    expect(JSON.parse(localStorage.getItem('smartlogix-session'))).toEqual(result)
  })

  it('falls back to explicit user data when the JWT is invalid', () => {
    sessionManager.saveSession({ token: 'header.invalid.signature', user: { userId: 3, firstName: 'Ana', lastName: 'Díaz', email: 'a@b.cl', rol: 'USER' } })
    expect(sessionManager.getUser()).toMatchObject({ id: 3, nombre: 'Ana', apellido: 'Díaz', email: 'a@b.cl', role: 'CLIENTE', active: true })
    expect(sessionManager.isAuthenticated()).toBe(true)
    expect(sessionManager.getAuthHeaders()).toEqual({ Authorization: 'Bearer header.invalid.signature' })
  })

  it('updates and clears a session', () => {
    sessionManager.saveSession({ token: null, user: {} })
    expect(sessionManager.getToken()).toBeNull()
    expect(sessionManager.isAuthenticated()).toBe(false)
    expect(sessionManager.getAuthHeaders()).toEqual({})

    expect(sessionManager.setUser({ phone: '999' })).toMatchObject({ nombre: 'Usuario', phone: '999', role: 'CLIENTE' })
    expect(sessionManager.getSession().user.phone).toBe('999')
    sessionManager.clearSession()
    expect(sessionManager.getSession()).toEqual({ token: null, user: null })
    expect(localStorage.getItem('smartlogix-session')).toBeNull()
  })
})
