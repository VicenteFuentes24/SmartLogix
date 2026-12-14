import { authService } from '@/services/authService'
import { inventoryService } from '@/services/inventoryService'
import { orderService } from '@/services/orderService'
import { shipmentService } from '@/services/shipmentService'
import { userService } from '@/services/userService'
import { notificationService } from '@/services/notificationService'
import { addressService } from '@/services/addressService'
import { sessionManager } from '@/services/sessionManager'
import { buildCategories } from '@/services/normalizers'

export class SmartLogixFacade {
  static instance = null

  constructor() {
    if (SmartLogixFacade.instance) {
      throw new Error('Ya existe una instancia. Usa SmartLogixFacade.getInstance()')
    }
  }

  static getInstance() {
    if (SmartLogixFacade.instance === null) {
      SmartLogixFacade.instance = new SmartLogixFacade()
    }
    return SmartLogixFacade.instance
  }

  login(credentials) {
    return authService.login(credentials)
  }

  register(data) {
    return authService.register(data)
  }

  logout() {
    return authService.logout()
  }

  getCurrentUser() {
    return sessionManager.getUser()
  }

  refreshProfile() {
    return authService.refreshProfile()
  }

  async loadCatalog() {
    const [products, categories] = await Promise.all([
      inventoryService.listProducts(),
      inventoryService.listCategories().catch(() => []),
    ])
    return { products, categories: categories.length ? buildCategories(products, categories) : buildCategories(products) }
  }

  async getProductDetail(id) {
    let product
    try {
      product = await inventoryService.getProductById(id)
    } catch {
      const products = await inventoryService.listProducts()
      product = products.find(item => item.id === id)
    }

    if (!product) return null

    const products = await inventoryService.listProducts()
    const related = products
      .filter(item => item.category === product.category && item.id !== product.id)
      .slice(0, 4)

    return { product, related }
  }

  async checkoutCart({ items, customer, address, paymentMethod, shipping, addressId }) {
    const user = sessionManager.getUser()
    if (!user?.id) throw new Error('Debes iniciar sesión antes de comprar.')

    const order = await orderService.createOrder({
      items: items.map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
      })),
      approved: paymentMethod !== 'rechazado',
      customer,
      address,
      paymentMethod,
      shippingCost: shipping,
      addressId,
    })

    return { orders: [order], order }

  }

  async loadOrdersForCurrentUser() {
    const user = sessionManager.getUser()
    if (!user?.id) return []
    if (user.role === 'ADMIN') return orderService.listOrders()
    return orderService.listOrdersByUser()
  }

  getOrderById(id) {
    return orderService.getOrderById(id)
  }

  async trackOrder(id) {
    const order = await orderService.getOrderById(id)
    try {
      const shipment = await shipmentService.getShipmentByOrderId(id)
      return { ...order, shipping: shipment }
    } catch {
      return order
    }
  }

  async loadAdminDashboard() {
    const [orders, products] = await Promise.all([
      orderService.listOrders(),
      inventoryService.listProducts(),
    ])

    return {
      orders,
      products,
      totalSales: orders.reduce((sum, order) => sum + Number(order.total ?? 0), 0),
      lowStock: products.filter(product => product.stock <= product.minStock),
      pending: orders.filter(order => ['pendiente', 'preparando'].includes(order.status)),
    }
  }

  listCategories() {
    return inventoryService.listCategories()
  }

  createCategory(category) {
    return inventoryService.createCategory(category)
  }

  updateCategory(id, category) {
    return inventoryService.updateCategory(id, category)
  }

  listAdminProducts() {
    return inventoryService.listProducts()
  }

  createProduct(product) {
    return inventoryService.createProduct(product)
  }

  updateProduct(id, product) {
    return inventoryService.updateProduct(id, product)
  }

  deactivateProduct(id) {
    return inventoryService.deactivateProduct(id)
  }

  listAdminOrders() {
    return orderService.listOrders()
  }

  updateOrderStatus(id, status) {
    return orderService.updateStatus(id, status)
  }

  listShipments() {
    return shipmentService.listShipments()
  }

  updateShipmentStatus(id, status) {
    return shipmentService.updateStatus(id, status)
  }

  listUsers() {
    return userService.listUsers()
  }

  toggleUserActive(id, active) {
    return userService.toggleActive(id, active)
  }

  updateMyPhone(phone) {
    return userService.updateMyPhone(phone)
  }

  adjustStock(productId, quantity) {
    return inventoryService.adjustStock(productId, quantity)
  }

  listNotifications() {
    return notificationService.listNotifications()
  }

  listAllNotificationsForAdmin() {
    return notificationService.listAllNotificationsForAdmin()
  }

  listUnreadNotifications() {
    return notificationService.listUnreadNotifications()
  }

  countUnreadNotifications() {
    return notificationService.countUnreadNotifications()
  }
  markNotificationAsRead(id) {
    return notificationService.markAsRead(id)
  }

  markAllNotificationsAsRead() {
    return notificationService.markAllAsRead()
  }

  listMyAddresses() {
    return addressService.listMyAddresses()
  }

  createAddress(address) {
    return addressService.createAddress(address)
  }

  updateAddress(id, address) {
    return addressService.updateAddress(id, address)
  }

  deleteAddress(id) {
    return addressService.deleteAddress(id)
  }

  setDefaultAddress(id) {
    return addressService.setDefaultAddress(id)
  }
}

export const smartLogixFacade = SmartLogixFacade.getInstance()

