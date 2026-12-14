import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  request: vi.fn(),
  requestFirst: vi.fn(),
  session: {
    saveSession: vi.fn(),
    getToken: vi.fn(),
    getUser: vi.fn(),
    setUser: vi.fn(),
    clearSession: vi.fn(),
  },
}))

vi.mock('../services/apiClient', () => ({
  apiClient: { request: mocks.request, requestFirst: mocks.requestFirst },
}))

vi.mock('../services/sessionManager', () => ({ sessionManager: mocks.session }))

import { addressService, normalizeAddress } from '../services/addressService'
import { authService } from '../services/authService'
import { inventoryService } from '../services/inventoryService'
import { normalizeNotification, notificationService } from '../services/notificationService'
import { orderService } from '../services/orderService'
import { paymentService } from '../services/paymentService'
import { shipmentService } from '../services/shipmentService'
import { userService } from '../services/userService'

describe('frontend service adapters', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.session.getToken.mockReturnValue(null)
    mocks.session.getUser.mockReturnValue(null)
    mocks.session.setUser.mockImplementation(user => user)
  })

  describe('authService', () => {
    it('logs in, persists the token and refreshes the authoritative profile', async () => {
      mocks.requestFirst.mockResolvedValue({ accessToken: 'jwt', usuario: { id: 1, email: 'a@b.cl', role: 'CLIENT' } })
      mocks.session.getToken.mockReturnValue('jwt')
      mocks.session.getUser.mockReturnValueOnce({ role: 'CLIENTE' }).mockReturnValueOnce({ id: '1', role: 'CLIENTE' })
      mocks.request.mockResolvedValue({ data: { id: 1, email: 'a@b.cl', role: 'CLIENT' } })

      await expect(authService.login({ email: 'a@b.cl', password: 'secret' })).resolves.toEqual({ id: '1', role: 'CLIENTE' })
      expect(mocks.requestFirst).toHaveBeenCalledWith(
        ['/api/users/login', '/api/users/auth/login', '/api/users/signin'],
        { method: 'POST', auth: false, body: { email: 'a@b.cl', password: 'secret' } },
      )
      expect(mocks.session.saveSession).toHaveBeenCalledWith(expect.objectContaining({ token: 'jwt' }))
      expect(mocks.session.setUser).toHaveBeenCalledWith(expect.objectContaining({ email: 'a@b.cl', role: 'CLIENTE' }))
    })

    it('rejects a login response without a token', async () => {
      mocks.requestFirst.mockResolvedValue({ user: { email: 'a@b.cl' } })
      await expect(authService.login({ email: 'a@b.cl', password: 'x' })).rejects.toThrow('No se pudo iniciar sesion')
    })

    it('registers without auto-login when no token is returned', async () => {
      mocks.requestFirst.mockResolvedValue({ id: 3, name: 'Ana', lastname: 'Pérez', email: 'ana@example.com', role: 'USER' })
      const user = await authService.register({ nombre: 'Ana', apellido: 'Pérez', email: 'ana@example.com', password: 'Valid123', phone: '9' })
      expect(mocks.requestFirst).toHaveBeenCalledWith(['/api/users/register', '/api/users'], {
        method: 'POST',
        auth: false,
        body: { name: 'Ana', lastname: 'Pérez', email: 'ana@example.com', password: 'Valid123', phone: '9' },
      })
      expect(user).toMatchObject({ id: '3', role: 'CLIENTE' })
      expect(mocks.session.saveSession).not.toHaveBeenCalled()
    })

    it('refreshes an authenticated profile and invalidates changed roles', async () => {
      mocks.session.getToken.mockReturnValue('jwt')
      mocks.session.getUser.mockReturnValueOnce({ role: 'ADMIN' })
      mocks.request.mockResolvedValue({ id: 1, role: 'CLIENT' })
      await expect(authService.refreshProfile()).rejects.toThrow('Tu rol cambio')
      expect(mocks.session.clearSession).toHaveBeenCalled()

      mocks.session.getToken.mockReturnValue(null)
      await expect(authService.refreshProfile()).resolves.toBeNull()
    })

    it('logs out and exposes the current user', () => {
      mocks.session.getUser.mockReturnValue({ id: 9 })
      expect(authService.getCurrentUser()).toEqual({ id: 9 })
      authService.logout()
      expect(mocks.session.clearSession).toHaveBeenCalled()
    })
  })

  describe('addressService', () => {
    it('normalizes address aliases and defaults', () => {
      expect(normalizeAddress({ addressId: 2, name: 'Casa', addressRegion: 'RM', street: 'Uno', number: 3, detail: 'A', principal: 1 }))
        .toMatchObject({ id: '2', alias: 'Casa', region: 'RM', calle: 'Uno', numero: 3, detalle: 'A', defaultAddress: true })
      expect(normalizeAddress({}, 1)).toMatchObject({ id: 'direccion-2', alias: 'Direccion 2', defaultAddress: false })
    })

    it('lists, creates, updates, deletes and selects addresses', async () => {
      mocks.request.mockResolvedValueOnce({ addresses: [{ id: 1, alias: 'Casa' }] })
      await expect(addressService.listMyAddresses()).resolves.toEqual([expect.objectContaining({ id: '1' })])

      mocks.request.mockResolvedValueOnce({ data: { id: 2 } })
      await addressService.createAddress({ alias: ' ', region: ' RM ', comuna: ' Stgo ', calle: ' Uno ', numero: ' 2 ', detalle: ' ' })
      expect(mocks.request).toHaveBeenLastCalledWith('/api/users/me/addresses', {
        method: 'POST',
        body: { alias: 'Direccion', region: 'RM', comuna: 'Stgo', calle: 'Uno', numero: '2', detalle: null, defaultAddress: false },
      })

      mocks.request.mockResolvedValueOnce({ id: 2, defaultAddress: true })
      await addressService.updateAddress(2, { alias: 'Oficina' })
      expect(mocks.request).toHaveBeenLastCalledWith('/api/users/me/addresses/2', expect.objectContaining({ method: 'PUT' }))

      mocks.request.mockResolvedValueOnce(undefined)
      await addressService.deleteAddress(2)
      expect(mocks.request).toHaveBeenLastCalledWith('/api/users/me/addresses/2', { method: 'DELETE' })

      mocks.request.mockResolvedValueOnce({ data: { id: 2, isDefault: true } })
      await expect(addressService.setDefaultAddress(2)).resolves.toMatchObject({ id: '2', defaultAddress: true })
    })
  })

  describe('inventoryService', () => {
    it('reads product collections and individual products', async () => {
      mocks.request.mockResolvedValueOnce({ products: [{ productId: 1, nombre: 'Mouse' }] })
      await expect(inventoryService.listProducts()).resolves.toEqual([expect.objectContaining({ id: '1', name: 'Mouse' })])
      expect(mocks.request).toHaveBeenCalledWith('/api/inventory/products', { auth: false })

      mocks.request.mockResolvedValueOnce({ data: { id: 2, name: 'Pad' } })
      await expect(inventoryService.getProductById(2)).resolves.toMatchObject({ id: '2', name: 'Pad' })
    })

    it('creates, updates, deactivates and adjusts stock', async () => {
      mocks.request.mockResolvedValue({ id: 3, name: 'Item', stock: 5 })
      await inventoryService.createProduct({ name: 'Item' })
      expect(mocks.request).toHaveBeenLastCalledWith('/api/inventory/products', { method: 'POST', body: { name: 'Item' } })
      await inventoryService.updateProduct(3, { name: 'Updated' })
      expect(mocks.request).toHaveBeenLastCalledWith('/api/inventory/products/3', { method: 'PUT', body: { name: 'Updated' } })
      await inventoryService.deactivateProduct(3)
      expect(mocks.request).toHaveBeenLastCalledWith('/api/inventory/products/3/deactivate', { method: 'PATCH' })
      await inventoryService.adjustStock(3, 4)
      expect(mocks.request).toHaveBeenLastCalledWith('/api/inventory/products/3/add?quantity=4', { method: 'PATCH' })
      await inventoryService.adjustStock(3, -2)
      expect(mocks.request).toHaveBeenLastCalledWith('/api/inventory/products/3/discount?quantity=2', { method: 'PATCH' })

      mocks.request.mockResolvedValueOnce({ content: [{ id: 3, stock: 1 }] })
      await expect(inventoryService.listLowStock()).resolves.toHaveLength(1)
    })
  })

  describe('orderService', () => {
    it('lists and gets normalized orders', async () => {
      mocks.request.mockResolvedValueOnce({ orders: [{ orderId: 1 }] })
      await expect(orderService.listOrders()).resolves.toEqual([expect.objectContaining({ id: '1' })])
      mocks.request.mockResolvedValueOnce([{ orderId: 2 }])
      await expect(orderService.listOrdersByUser()).resolves.toEqual([expect.objectContaining({ id: '2' })])
      mocks.request.mockResolvedValueOnce({ data: { orderId: 3 } })
      await expect(orderService.getOrderById(3)).resolves.toMatchObject({ id: '3' })
    })

    it('creates an order with valid cart items', async () => {
      mocks.request.mockResolvedValue({ id: 10 })
      await orderService.createOrder({
        items: [{ product: { id: 4 }, quantity: '2' }, { productId: null, quantity: 1 }, { productId: 5, quantity: 0 }],
        approved: false,
        customer: { nombre: 'A' },
        address: { comuna: 'B' },
        addressId: 7,
        paymentMethod: 'webpay',
        shipping: '1990',
      })
      expect(mocks.request).toHaveBeenCalledWith('/api/orders', {
        method: 'POST',
        body: expect.objectContaining({ items: [{ productId: 4, quantity: 2 }], approved: false, shippingCost: 1990 }),
      })
    })

    it('supports the legacy single-product body and status mappings', async () => {
      mocks.request.mockResolvedValue({ id: 11 })
      await orderService.createOrder({ productId: 8, quantity: 3 })
      expect(mocks.request).toHaveBeenLastCalledWith('/api/orders', { method: 'POST', body: expect.objectContaining({ productId: 8, quantity: 3, approved: true, shippingCost: 0 }) })
      await orderService.updateStatus(11, 'enviado')
      expect(mocks.request).toHaveBeenLastCalledWith('/api/orders/11/status?status=SHIPPED', { method: 'PATCH' })
      await orderService.updateStatus(11, 'custom')
      expect(mocks.request).toHaveBeenLastCalledWith('/api/orders/11/status?status=CUSTOM', { method: 'PATCH' })
    })
  })

  describe('payment, shipment, notification and user services', () => {
    it('creates and queries payments', async () => {
      mocks.request.mockResolvedValue({ status: 'APPROVED' })
      await paymentService.createPayment({ orderId: 1, userId: 2, amount: 3000 })
      expect(mocks.request).toHaveBeenCalledWith('/api/payments/process', { method: 'POST', body: { orderId: 1, userId: 2, total: 3000, approved: true } })
      mocks.requestFirst.mockResolvedValue({ status: 'APPROVED' })
      await paymentService.getPaymentStatus(5)
      expect(mocks.requestFirst).toHaveBeenCalledWith(['/api/payments/5', '/api/payments/5/status'])
    })

    it('lists, finds and updates shipments', async () => {
      mocks.request.mockResolvedValueOnce({ shipments: [{ shipmentId: 1 }] })
      await expect(shipmentService.listShipments()).resolves.toHaveLength(1)
      mocks.requestFirst.mockResolvedValueOnce([{ shipmentId: 2, orderId: 9 }])
      await expect(shipmentService.getShipmentByOrderId('A B')).resolves.toMatchObject({ id: '2', orderId: '9' })
      expect(mocks.requestFirst).toHaveBeenCalledWith(['/api/shipments/order/A B', '/api/shipments/orders/A B', '/api/shipments?orderId=A%20B'])
      mocks.request.mockResolvedValue({ shipmentId: 2 })
      await shipmentService.updateStatus(2, 'entregado')
      expect(mocks.request).toHaveBeenLastCalledWith('/api/shipments/2/status?status=DELIVERED', { method: 'PATCH' })
      await shipmentService.updateStatus(2, 'custom')
      expect(mocks.request).toHaveBeenLastCalledWith('/api/shipments/2/status?status=CUSTOM', { method: 'PATCH' })
    })

    it('normalizes, lists and reads notifications', async () => {
      expect(normalizeNotification({ notificationId: 4, type: 'LOW_STOCK', leida: true, date: '2026-06-17T10:00:00' }))
        .toMatchObject({ id: '4', type: 'stock', title: 'Notificación', read: true, date: '2026-06-17' })
      mocks.request.mockResolvedValueOnce({ notifications: [{ id: 1, type: 'INFO' }] })
      await expect(notificationService.listNotifications()).resolves.toEqual([expect.objectContaining({ type: 'info' })])
      mocks.request.mockResolvedValueOnce({ notifications: [{ id: 2, type: 'ORDER.CREATED' }] })
      await expect(notificationService.listAllNotificationsForAdmin()).resolves.toEqual([expect.objectContaining({ type: 'pedido' })])
      expect(mocks.request).toHaveBeenLastCalledWith('/api/notifications/admin/all')
      mocks.request.mockResolvedValueOnce({ data: { id: 1, read: true } })
      await notificationService.markAsRead(1)
      expect(mocks.request).toHaveBeenLastCalledWith('/api/notifications/1/read', { method: 'PATCH' })
    })

    it('lists, gets, toggles and updates users', async () => {
      mocks.request.mockResolvedValueOnce({ users: [{ userId: 1 }] })
      await expect(userService.listUsers()).resolves.toHaveLength(1)
      mocks.request.mockResolvedValueOnce({ data: { id: 2 } })
      await expect(userService.getUserById(2)).resolves.toMatchObject({ id: '2' })
      mocks.requestFirst.mockResolvedValueOnce({ data: { id: 2, active: false } })
      await userService.toggleActive(2, false)
      expect(mocks.requestFirst).toHaveBeenCalledWith(['/api/users/2/active', '/api/users/2'], { method: 'PATCH', body: { active: false } })
      mocks.request.mockResolvedValueOnce({ data: { id: 2, phone: '999' } })
      mocks.session.getUser.mockReturnValue({ id: '2', phone: '999' })
      await expect(userService.updateMyPhone('999')).resolves.toEqual({ id: '2', phone: '999' })
      expect(mocks.session.setUser).toHaveBeenCalledWith(expect.objectContaining({ id: '2', phone: '999' }))
    })
  })
})

