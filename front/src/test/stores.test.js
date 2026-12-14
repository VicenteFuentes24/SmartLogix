import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  facade: {
    login: vi.fn(), register: vi.fn(), logout: vi.fn(), updateMyPhone: vi.fn(), refreshProfile: vi.fn(),
  },
  session: { getUser: vi.fn(), getToken: vi.fn() },
}))

vi.mock('@/facades/SmartLogixFacade', () => ({ smartLogixFacade: mocks.facade }))
vi.mock('@/services/sessionManager', () => ({ sessionManager: mocks.session }))

import { useAuth } from '../store/authStore'
import { useCart } from '../store/cartStore'

describe('auth store', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.session.getUser.mockReturnValue(null)
    mocks.session.getToken.mockReturnValue(null)
    useAuth.setState({ user: null, loading: false, bootstrapped: false, error: null })
  })

  it('handles successful and failed login attempts', async () => {
    mocks.facade.login.mockResolvedValue({ id: 1 })
    await expect(useAuth.getState().login('a@b.cl', 'secret')).resolves.toEqual({ id: 1 })
    expect(mocks.facade.login).toHaveBeenCalledWith({ email: 'a@b.cl', password: 'secret' })
    expect(useAuth.getState()).toMatchObject({ user: { id: 1 }, loading: false, error: null })

    mocks.facade.login.mockRejectedValue(new Error('Credenciales inválidas'))
    await expect(useAuth.getState().login('bad', 'bad')).rejects.toThrow('Credenciales inválidas')
    expect(useAuth.getState()).toMatchObject({ loading: false, error: 'Credenciales inválidas' })
  })

  it('registers using the persisted session user when available', async () => {
    mocks.facade.register.mockResolvedValue({ id: 2, name: 'temporary' })
    mocks.session.getUser.mockReturnValue({ id: 2, name: 'persisted' })
    await expect(useAuth.getState().register({ email: 'new@example.com' })).resolves.toMatchObject({ id: 2 })
    expect(useAuth.getState().user).toEqual({ id: 2, name: 'persisted' })

    mocks.facade.register.mockRejectedValue(new Error('Duplicado'))
    await expect(useAuth.getState().register({ email: 'new@example.com' })).rejects.toThrow('Duplicado')
    expect(useAuth.getState().error).toBe('Duplicado')
  })

  it('logs out and synchronizes the local session', () => {
    useAuth.getState().logout()
    expect(mocks.facade.logout).toHaveBeenCalled()
    expect(useAuth.getState()).toMatchObject({ user: null, error: null, bootstrapped: true })

    mocks.session.getUser.mockReturnValue({ id: 3 })
    useAuth.getState().syncSession()
    expect(useAuth.getState().user).toEqual({ id: 3 })
  })

  it('updates the phone and records service errors', async () => {
    mocks.facade.updateMyPhone.mockResolvedValue({ id: 1, phone: '999' })
    await expect(useAuth.getState().updateMyPhone('999')).resolves.toMatchObject({ phone: '999' })
    expect(useAuth.getState().user.phone).toBe('999')

    mocks.facade.updateMyPhone.mockRejectedValue(new Error('Sin conexión'))
    await expect(useAuth.getState().updateMyPhone('888')).rejects.toThrow('Sin conexión')
    expect(useAuth.getState()).toMatchObject({ loading: false, error: 'Sin conexión' })
  })

  it('bootstraps without a token, with a valid profile, and with a fallback session', async () => {
    await expect(useAuth.getState().refreshProfile()).resolves.toBeNull()
    expect(useAuth.getState()).toMatchObject({ user: null, bootstrapped: true })

    mocks.session.getToken.mockReturnValue('jwt')
    mocks.facade.refreshProfile.mockResolvedValue({ id: 4 })
    await expect(useAuth.getState().refreshProfile()).resolves.toEqual({ id: 4 })
    expect(useAuth.getState()).toMatchObject({ user: { id: 4 }, loading: false, bootstrapped: true })

    mocks.facade.refreshProfile.mockRejectedValue(new Error('API caída'))
    mocks.session.getUser.mockReturnValue({ id: 4, cached: true })
    await expect(useAuth.getState().refreshProfile()).resolves.toEqual({ id: 4, cached: true })
    expect(useAuth.getState()).toMatchObject({ user: { id: 4, cached: true }, error: 'API caída', loading: false })
  })
})

describe('cart store', () => {
  const mouse = { id: 1, name: 'Mouse', price: 1000, stock: 5 }
  const pad = { id: 2, name: 'Pad', price: 500, stock: 2 }

  beforeEach(() => {
    localStorage.clear()
    useCart.setState({ items: [] })
  })

  it('ignores unavailable products and clamps new quantities to stock', () => {
    useCart.getState().add({ id: 9, price: 1, stock: 0 })
    expect(useCart.getState().items).toEqual([])
    useCart.getState().add(mouse, 99)
    expect(useCart.getState().items[0].quantity).toBe(5)
  })

  it('adds products, merges repeated items and computes totals', () => {
    useCart.getState().add(mouse, 2)
    useCart.getState().add(mouse, 2)
    useCart.getState().add(pad, 0)
    expect(useCart.getState().items).toEqual([
      { product: mouse, quantity: 4 },
      { product: pad, quantity: 1 },
    ])
    expect(useCart.getState().count()).toBe(5)
    expect(useCart.getState().total()).toBe(4500)
  })

  it('changes quantities, removes items and clears the cart', () => {
    useCart.getState().add(mouse)
    useCart.getState().add(pad)
    useCart.getState().setQty(1, 10)
    expect(useCart.getState().items.find(item => item.product.id === 1).quantity).toBe(5)
    useCart.getState().setQty(1, 0)
    expect(useCart.getState().items.find(item => item.product.id === 1).quantity).toBe(1)
    useCart.getState().remove(2)
    expect(useCart.getState().items).toHaveLength(1)
    useCart.getState().clear()
    expect(useCart.getState().items).toEqual([])
  })
})
