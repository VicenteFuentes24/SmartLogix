import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  auth: { login: vi.fn(), register: vi.fn(), logout: vi.fn(), refreshProfile: vi.fn() },
  inventory: { listProducts: vi.fn(), listCategories: vi.fn(), getProductById: vi.fn(), createProduct: vi.fn(), updateProduct: vi.fn(), deactivateProduct: vi.fn(), adjustStock: vi.fn(), createCategory: vi.fn(), updateCategory: vi.fn() },
  order: { createOrder: vi.fn(), listOrders: vi.fn(), listOrdersByUser: vi.fn(), getOrderById: vi.fn(), updateStatus: vi.fn() },
  shipment: { getShipmentByOrderId: vi.fn(), listShipments: vi.fn(), updateStatus: vi.fn() },
  user: { listUsers: vi.fn(), toggleActive: vi.fn(), updateMyPhone: vi.fn() },
  notification: { listNotifications: vi.fn(), listUnreadNotifications: vi.fn(), countUnreadNotifications: vi.fn(), markAsRead: vi.fn(), markAllAsRead: vi.fn() },
  address: { listMyAddresses: vi.fn(), createAddress: vi.fn(), updateAddress: vi.fn(), deleteAddress: vi.fn(), setDefaultAddress: vi.fn() },
  session: { getUser: vi.fn() },
  buildCategories: vi.fn(),
}))

vi.mock('@/services/authService', () => ({ authService: mocks.auth }))
vi.mock('@/services/inventoryService', () => ({ inventoryService: mocks.inventory }))
vi.mock('@/services/orderService', () => ({ orderService: mocks.order }))
vi.mock('@/services/shipmentService', () => ({ shipmentService: mocks.shipment }))
vi.mock('@/services/userService', () => ({ userService: mocks.user }))
vi.mock('@/services/notificationService', () => ({ notificationService: mocks.notification }))
vi.mock('@/services/addressService', () => ({ addressService: mocks.address }))
vi.mock('@/services/sessionManager', () => ({ sessionManager: mocks.session }))
vi.mock('@/services/normalizers', () => ({ buildCategories: mocks.buildCategories }))

import { SmartLogixFacade, smartLogixFacade } from '../facades/SmartLogixFacade'

describe('SmartLogixFacade', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.session.getUser.mockReturnValue({ id: 1, role: 'CLIENTE' })
  })

  it('implements a singleton', () => {
    expect(SmartLogixFacade.getInstance()).toBe(smartLogixFacade)
    expect(() => new SmartLogixFacade()).toThrow('Ya existe una instancia')
  })

  it('coordinates authentication and catalog loading', async () => {
    mocks.auth.login.mockResolvedValue({ id: 1 })
    mocks.auth.register.mockResolvedValue({ id: 2 })
    mocks.auth.refreshProfile.mockResolvedValue({ id: 1 })
    expect(await smartLogixFacade.login({ email: 'a' })).toEqual({ id: 1 })
    expect(await smartLogixFacade.register({ email: 'b' })).toEqual({ id: 2 })
    expect(await smartLogixFacade.refreshProfile()).toEqual({ id: 1 })
    expect(smartLogixFacade.getCurrentUser()).toEqual({ id: 1, role: 'CLIENTE' })
    smartLogixFacade.logout()
    expect(mocks.auth.logout).toHaveBeenCalled()

    const products = [{ id: '1', category: 'tech' }]
    mocks.inventory.listProducts.mockResolvedValue(products)
    mocks.inventory.listCategories.mockResolvedValue([{ slug: 'tech', name: 'Tech' }])
    mocks.buildCategories.mockReturnValue([{ slug: 'tech' }])
    await expect(smartLogixFacade.loadCatalog()).resolves.toEqual({ products, categories: [{ slug: 'tech' }] })
  })

  it('loads product details and related products', async () => {
    const product = { id: '1', category: 'tech' }
    mocks.inventory.getProductById.mockResolvedValue(product)
    mocks.inventory.listProducts.mockResolvedValue([
      product,
      { id: '2', category: 'tech' },
      { id: '3', category: 'home' },
      { id: '4', category: 'tech' },
      { id: '5', category: 'tech' },
      { id: '6', category: 'tech' },
      { id: '7', category: 'tech' },
    ])
    const result = await smartLogixFacade.getProductDetail('1')
    expect(result.product).toBe(product)
    expect(result.related).toHaveLength(4)
    expect(result.related.every(item => item.id !== '1' && item.category === 'tech')).toBe(true)
  })

  it('falls back to the catalog and returns null for an absent product', async () => {
    const product = { id: '2', category: 'home' }
    mocks.inventory.getProductById.mockRejectedValue(new Error('404'))
    mocks.inventory.listProducts.mockResolvedValueOnce([product]).mockResolvedValueOnce([product, { id: '3', category: 'home' }])
    await expect(smartLogixFacade.getProductDetail('2')).resolves.toEqual({ product, related: [{ id: '3', category: 'home' }] })

    mocks.inventory.getProductById.mockRejectedValue(new Error('404'))
    mocks.inventory.listProducts.mockResolvedValueOnce([])
    await expect(smartLogixFacade.getProductDetail('missing')).resolves.toBeNull()
  })

  it('requires a session and creates a checkout order', async () => {
    mocks.session.getUser.mockReturnValueOnce(null)
    await expect(smartLogixFacade.checkoutCart({ items: [] })).rejects.toThrow('iniciar sesi')

    mocks.session.getUser.mockReturnValue({ id: 1 })
    mocks.order.createOrder.mockResolvedValue({ id: 20 })
    await expect(smartLogixFacade.checkoutCart({
      items: [{ product: { id: 4 }, quantity: 2 }],
      customer: { nombre: 'A' },
      address: { calle: 'B' },
      paymentMethod: 'rechazado',
      shipping: 1990,
      addressId: 8,
    })).resolves.toEqual({ orders: [{ id: 20 }], order: { id: 20 } })
    expect(mocks.order.createOrder).toHaveBeenCalledWith(expect.objectContaining({ items: [{ productId: 4, quantity: 2 }], approved: false, shippingCost: 1990, addressId: 8 }))
  })

  it('loads orders according to the current role', async () => {
    mocks.session.getUser.mockReturnValueOnce(null)
    await expect(smartLogixFacade.loadOrdersForCurrentUser()).resolves.toEqual([])
    mocks.session.getUser.mockReturnValueOnce({ id: 1, role: 'ADMIN' })
    mocks.order.listOrders.mockResolvedValue(['admin'])
    await expect(smartLogixFacade.loadOrdersForCurrentUser()).resolves.toEqual(['admin'])
    mocks.session.getUser.mockReturnValueOnce({ id: 2, role: 'CLIENTE' })
    mocks.order.listOrdersByUser.mockResolvedValue(['client'])
    await expect(smartLogixFacade.loadOrdersForCurrentUser()).resolves.toEqual(['client'])
  })

  it('tracks an order with or without shipment availability', async () => {
    mocks.order.getOrderById.mockResolvedValue({ id: 3, status: 'pagado' })
    mocks.shipment.getShipmentByOrderId.mockResolvedValue({ id: 7 })
    await expect(smartLogixFacade.trackOrder(3)).resolves.toEqual({ id: 3, status: 'pagado', shipping: { id: 7 } })
    mocks.shipment.getShipmentByOrderId.mockRejectedValue(new Error('not ready'))
    await expect(smartLogixFacade.trackOrder(3)).resolves.toEqual({ id: 3, status: 'pagado' })
  })

  it('calculates dashboard metrics', async () => {
    mocks.order.listOrders.mockResolvedValue([
      { total: 100, status: 'pendiente' },
      { total: '200', status: 'preparando' },
      { status: 'entregado' },
    ])
    mocks.inventory.listProducts.mockResolvedValue([
      { id: 1, stock: 2, minStock: 2 },
      { id: 2, stock: 5, minStock: 1 },
    ])
    await expect(smartLogixFacade.loadAdminDashboard()).resolves.toMatchObject({ totalSales: 300, lowStock: [{ id: 1, stock: 2, minStock: 2 }] })
    expect((await smartLogixFacade.loadAdminDashboard()).pending).toHaveLength(2)
  })

  it('delegates administrative, notification and address operations', async () => {
    mocks.order.getOrderById.mockResolvedValue({ id: 1 })
    await smartLogixFacade.getOrderById(1)
    await smartLogixFacade.listAdminProducts()
    await smartLogixFacade.createProduct({ name: 'A' })
    await smartLogixFacade.updateProduct(1, { name: 'B' })
    await smartLogixFacade.deactivateProduct(1)
    await smartLogixFacade.listAdminOrders()
    await smartLogixFacade.updateOrderStatus(1, 'pagado')
    await smartLogixFacade.listShipments()
    await smartLogixFacade.updateShipmentStatus(1, 'enviado')
    await smartLogixFacade.listUsers()
    await smartLogixFacade.toggleUserActive(1, false)
    await smartLogixFacade.updateMyPhone('999')
    await smartLogixFacade.adjustStock(1, -2)
    await smartLogixFacade.listNotifications()
    await smartLogixFacade.listUnreadNotifications()
    await smartLogixFacade.countUnreadNotifications()
    await smartLogixFacade.markNotificationAsRead(1)
    await smartLogixFacade.markAllNotificationsAsRead()
    await smartLogixFacade.listMyAddresses()
    await smartLogixFacade.createAddress({ alias: 'Casa' })
    await smartLogixFacade.updateAddress(1, { alias: 'Oficina' })
    await smartLogixFacade.deleteAddress(1)
    await smartLogixFacade.setDefaultAddress(1)

    expect(mocks.inventory.createProduct).toHaveBeenCalledWith({ name: 'A' })
    expect(mocks.order.updateStatus).toHaveBeenCalledWith(1, 'pagado')
    expect(mocks.user.toggleActive).toHaveBeenCalledWith(1, false)
    expect(mocks.notification.listUnreadNotifications).toHaveBeenCalled()
    expect(mocks.notification.countUnreadNotifications).toHaveBeenCalled()
    expect(mocks.notification.markAllAsRead).toHaveBeenCalled()
    expect(mocks.address.setDefaultAddress).toHaveBeenCalledWith(1)
  })
})

