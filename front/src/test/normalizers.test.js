import { describe, expect, it } from 'vitest'
import {
  buildCategories,
  normalizeOrder,
  normalizeProduct,
  normalizeRole,
  normalizeShipment,
  normalizeStatus,
  normalizeUser,
  slugify,
} from '../services/normalizers'

describe('normalizers', () => {
  it('normalizes slugs and roles', () => {
    expect(slugify('  Tecnología & Hogar  ')).toBe('tecnologia-hogar')
    expect(slugify('---')).toBe('general')
    expect(normalizeRole()).toBe('CLIENTE')
    expect(normalizeRole('ROLE_USER')).toBe('CLIENTE')
    expect(normalizeRole('customer')).toBe('CLIENTE')
    expect(normalizeRole('admin')).toBe('ADMIN')
  })

  it('normalizes a complete product', () => {
    const product = normalizeProduct({
      productId: 7,
      nombre: 'Teclado',
      descripcion: 'Mecánico',
      precio: '39990',
      categoria: 'Periféricos',
      cantidad: '5',
      stockMinimo: '2',
      activo: false,
      destacado: false,
      imageUrl: 'image.png',
      images: ['one.png'],
      sku: 'TEC-7',
    })

    expect(product).toMatchObject({
      id: '7',
      name: 'Teclado',
      description: 'Mecánico',
      price: 39990,
      category: 'perifericos',
      categoryName: 'Periféricos',
      stock: 5,
      minStock: 2,
      active: false,
      featured: false,
      image: 'image.png',
      gallery: ['one.png'],
      sku: 'TEC-7',
    })
  })

  it('uses safe product defaults for incomplete backend data', () => {
    const product = normalizeProduct({ uuid: 'abc', price: 'not-a-number', stock: 'x', minStock: 'x' }, 5)
    expect(product.id).toBe('abc')
    expect(product.name).toBe('Producto 6')
    expect(product.price).toBe(0)
    expect(product.stock).toBe(0)
    expect(product.minStock).toBe(0)
    expect(product.active).toBe(true)
    expect(product.featured).toBe(false)
    expect(product.image).toContain('sig=abc')
  })

  it('normalizes users from the supported field aliases', () => {
    expect(normalizeUser({
      userId: 4,
      name: 'Ana Pérez Soto',
      correo: 'ana@example.com',
      rol: 'ROLE_CLIENT',
      enabled: false,
      telefono: '912345678',
      direccion: 'Santiago',
    })).toMatchObject({
      id: '4',
      nombre: 'Ana Pérez Soto',
      apellido: 'Pérez Soto',
      email: 'ana@example.com',
      role: 'CLIENTE',
      active: false,
      phone: '912345678',
      address: 'Santiago',
    })

    expect(normalizeUser({ status: 'INACTIVE' }, 2)).toMatchObject({
      id: 'usuario-3',
      nombre: '',
      active: false,
      role: 'CLIENTE',
    })
  })

  it.each([
    ['PENDING', 'pendiente'],
    ['PAYMENT_REJECTED', 'cancelado'],
    ['PAID', 'pagado'],
    ['PROCESSING', 'preparando'],
    ['EN_CAMINO', 'enviado'],
    ['DELIVERED', 'entregado'],
    ['CANCELLED', 'cancelado'],
    ['CUSTOM', 'custom'],
    [undefined, 'pendiente'],
  ])('maps status %s to %s', (source, expected) => {
    expect(normalizeStatus(source)).toBe(expected)
  })

  it('normalizes shipments and pending operational fields', () => {
    const shipment = normalizeShipment({
      shipmentId: 9,
      pedidoId: 2,
      numeroPedido: 'SLX-2',
      transportista: '-',
      codigoSeguimiento: '',
      estado: 'SHIPPED',
      addressRegion: 'RM',
      addressComuna: 'Santiago',
      addressCalle: 'Alameda',
      addressNumero: '10',
      addressDetalle: 'Depto 2',
    })

    expect(shipment).toMatchObject({
      id: '9',
      orderId: '2',
      orderNumber: 'SLX-2',
      carrier: 'Pendiente de asignacion',
      trackingCode: 'Pendiente de asignacion',
      status: 'enviado',
      address: { region: 'RM', comuna: 'Santiago', calle: 'Alameda', numero: '10', detalle: 'Depto 2' },
    })

    expect(normalizeShipment({ status: 'UNKNOWN', company: 'Chilexpress', tracking: 'ABC' }, 1))
      .toMatchObject({ id: 'envio-2', status: 'pendiente', carrier: 'Chilexpress', trackingCode: 'ABC' })
  })

  it('normalizes orders with item collections and calculated totals', () => {
    const order = normalizeOrder({
      orderId: 42,
      orderNumber: 'ORD-42',
      createdAt: '2026-06-17T12:00:00Z',
      estado: 'PAID',
      orderItems: [
        { product: { id: 1, name: 'Mouse', price: 1000 }, cantidad: 2 },
        { productId: 2, productName: 'Pad', unitPrice: 500, quantity: 1 },
      ],
      cliente: { firstName: 'Eva', lastName: 'Díaz', email: 'eva@example.com', phone: '9' },
      shippingAddress: { region: 'RM', comuna: 'Ñuñoa', street: 'Irarrázaval', number: '99', detail: 'A' },
      metodoPago: 'debito',
      costoEnvio: '2500',
    })

    expect(order).toMatchObject({
      id: '42',
      number: 'ORD-42',
      date: '2026-06-17',
      status: 'pagado',
      total: 2500,
      paymentMethod: 'debito',
      shippingCost: 2500,
      customer: { nombre: 'Eva', apellido: 'Díaz', email: 'eva@example.com', telefono: '9' },
      address: { region: 'RM', comuna: 'Ñuñoa', calle: 'Irarrázaval', numero: '99', detalle: 'A' },
    })
    expect(order.items).toHaveLength(2)
    expect(order.shipping.orderId).toBe('42')
  })

  it('normalizes the flat legacy order representation', () => {
    const order = normalizeOrder({
      id: 'abcdefghijk',
      productId: 8,
      productName: 'Monitor',
      unitPrice: 80000,
      quantity: 2,
      totalAmount: 160000,
      customerName: 'Cliente',
      region: 'Biobío',
      comuna: 'Concepción',
      street: 'Orompello',
      streetNumber: '20',
    })

    expect(order.number).toBe('SLX-ABCDEFGH')
    expect(order.items[0].quantity).toBe(2)
    expect(order.items[0].product.name).toBe('Monitor')
    expect(order.total).toBe(160000)
    expect(order.address.numero).toBe('20')
  })

  it('builds unique categories preserving order and the latest display name', () => {
    expect(buildCategories([
      { category: 'hogar', categoryName: 'Hogar' },
      { category: 'hogar', categoryName: 'Casa' },
      { category: 'tech' },
    ])).toEqual([
      expect.objectContaining({ id: 'cat-1', slug: 'hogar', name: 'Casa' }),
      expect.objectContaining({ id: 'cat-2', slug: 'tech', name: 'Tech' }),
    ])
  })
})
