const placeholder = seed => `https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80&sig=${encodeURIComponent(seed)}`

export const slugify = value => String(value || 'general')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/(^-|-$)/g, '') || 'general'

export function normalizeRole(role) {
  const clean = String(role || 'CLIENTE').replace('ROLE_', '').toUpperCase()
  if (['CLIENT', 'USER', 'CUSTOMER'].includes(clean)) return 'CLIENTE'
  return clean
}

export function normalizeProduct(raw = {}, index = 0) {
  const id = raw.id ?? raw.productId ?? raw.uuid ?? raw.sku ?? `producto-${index + 1}`
  const categoryObject = raw.category && typeof raw.category === 'object' ? raw.category : null
  const categoryId = raw.categoryId ?? raw.categoriaId ?? raw.category_id ?? categoryObject?.id ?? null
  const categoryNameRaw = raw.categoryName
    ?? raw.categoriaNombre
    ?? categoryObject?.name
    ?? (typeof raw.category === 'string' ? raw.category : null)
    ?? raw.categoria
    ?? raw.tipo
    ?? 'general'
  const categorySlugRaw = raw.categorySlug ?? raw.category_slug ?? categoryObject?.slug ?? categoryNameRaw
  const category = slugify(categorySlugRaw)
  const stock = Number(raw.stock ?? raw.quantity ?? raw.cantidad ?? raw.availableStock ?? 0)
  const minStock = Number(raw.minStock ?? raw.minimumStock ?? raw.minimum_stock ?? raw.stockMinimo ?? raw.minimum_stock_alert ?? 0)
  const price = Number(raw.price ?? raw.precio ?? raw.unitPrice ?? raw.valor ?? 0)

  return {
    ...raw,
    id: String(id),
    name: raw.name ?? raw.nombre ?? raw.productName ?? raw.descripcionCorta ?? `Producto ${index + 1}`,
    description: raw.description ?? raw.descripcion ?? raw.detail ?? raw.sku ?? 'Producto disponible en SmartLogix.',
    price: Number.isFinite(price) ? price : 0,
    categoryId: categoryId == null ? null : String(categoryId),
    category,
    categoryName: String(categoryNameRaw),
    categoryImageUrl: raw.categoryImageUrl ?? raw.categoriaImageUrl ?? categoryObject?.imageUrl ?? categoryObject?.image ?? null,
    stock: Number.isFinite(stock) ? stock : 0,
    minStock: Number.isFinite(minStock) ? minStock : 0,
    active: raw.active ?? raw.activo ?? true,
    featured: raw.featured ?? raw.destacado ?? index < 4,
    image: raw.image ?? raw.imageUrl ?? raw.urlImagen ?? placeholder(id),
    gallery: raw.gallery ?? raw.images ?? [],
    sku: raw.sku ?? '',
  }
}

export function normalizeCategory(raw = {}, index = 0) {
  const name = raw.name ?? raw.nombre ?? raw.categoryName ?? raw.categoria ?? raw.slug ?? `Categoría ${index + 1}`
  const slug = slugify(raw.slug ?? raw.category ?? raw.categoriaSlug ?? name)
  const id = raw.id ?? raw.categoryId ?? raw.uuid ?? slug

  return {
    ...raw,
    id: String(id),
    name: String(name),
    slug,
    imageUrl: raw.imageUrl ?? raw.image ?? raw.urlImagen ?? placeholder(slug),
    active: raw.active ?? raw.activo ?? true,
  }
}
export function normalizeUser(raw = {}, index = 0) {
  const fullName = raw.name ?? raw.nombreCompleto ?? ''
  const [first = 'Usuario', ...rest] = fullName.split(' ')

  return {
    ...raw,
    id: String(raw.id ?? raw.userId ?? raw.uuid ?? `usuario-${index + 1}`),
    nombre: raw.nombre ?? raw.name ?? raw.firstName ?? first,
    apellido: raw.apellido ?? raw.lastname ?? raw.lastName ?? rest.join(' '),
    email: raw.email ?? raw.correo ?? '',
    role: normalizeRole(raw.role ?? raw.rol),
    active: raw.active ?? raw.enabled ?? raw.activo ?? (raw.status ? raw.status === 'ACTIVE' : true),
    phone: raw.phone ?? raw.telefono ?? '',
    address: raw.address ?? raw.direccion ?? '',
  }
}

export function normalizeStatus(status) {
  const value = String(status || 'pendiente').toUpperCase()
  const map = {
    PENDING: 'pendiente',
    CREATED: 'pendiente',
    PAYMENT_PENDING: 'pendiente',
    STOCK_VALIDATION_PENDING: 'preparando',
    SHIPMENT_CREATED: 'preparando',
    SHIPMENT_PENDING: 'preparando',
    CREATE: 'pendiente',
    CREADO: 'pendiente',
    PENDIENTE: 'pendiente',
    PAYMENT_REJECTED: 'cancelado',
    REJECTED: 'cancelado',
    FAILED: 'cancelado',
    PAID: 'pagado',
    PAGADO: 'pagado',
    PREPARING: 'preparando',
    PROCESSING: 'preparando',
    PREPARANDO: 'preparando',
    SHIPPED: 'enviado',
    SENT: 'enviado',
    ENVIADO: 'enviado',
    EN_CAMINO: 'enviado',
    DELIVERED: 'entregado',
    ENTREGADO: 'entregado',
    CANCELED: 'cancelado',
    CANCELLED: 'cancelado',
    CANCELADO: 'cancelado',
  }
  return map[value] ?? String(status || 'pendiente').toLowerCase()
}

export function normalizeShipment(raw = {}, index = 0) {
  const status = normalizeStatus(raw.status ?? raw.estado ?? raw.shippingStatus)
  const addressRaw = raw.address ?? raw.direccion ?? raw.shippingAddress ?? {}
  const pending = value => {
    const clean = String(value ?? '').trim()
    return !clean || clean === '-' ? 'Pendiente de asignacion' : clean
  }
  return {
    ...raw,
    id: String(raw.id ?? raw.shipmentId ?? `envio-${index + 1}`),
    orderId: String(raw.orderId ?? raw.pedidoId ?? raw.order?.id ?? ''),
    orderNumber: raw.orderNumber ?? raw.numeroPedido ?? raw.order?.number ?? raw.order?.id ?? '-',
    carrier: pending(raw.carrier ?? raw.transportista ?? raw.company),
    trackingCode: pending(raw.trackingCode ?? raw.codigoSeguimiento ?? raw.tracking),
    status: ['pendiente', 'preparando', 'enviado', 'entregado'].includes(status) ? status : 'pendiente',
    address: {
      ...addressRaw,
      region: addressRaw.region ?? raw.addressRegion ?? '',
      comuna: addressRaw.comuna ?? raw.addressComuna ?? '',
      calle: addressRaw.calle ?? addressRaw.street ?? raw.addressCalle ?? '',
      numero: addressRaw.numero ?? addressRaw.number ?? raw.addressNumero ?? '',
      detalle: addressRaw.detalle ?? addressRaw.detail ?? raw.addressDetalle ?? '',
    },
  }
}

export function normalizeOrder(raw = {}, index = 0) {
  const id = raw.id ?? raw.orderId ?? raw.uuid ?? `pedido-${index + 1}`
  const status = normalizeStatus(raw.status ?? raw.estado)
  const itemsSource = raw.items ?? raw.orderItems ?? raw.products ?? null
  const items = Array.isArray(itemsSource) && itemsSource.length > 0
    ? itemsSource.map((item, itemIndex) => ({
        product: normalizeProduct(item.product ?? item.producto ?? item, itemIndex),
        quantity: Number(item.quantity ?? item.cantidad ?? raw.quantity ?? 1),
      }))
    : [{
        product: normalizeProduct({
          id: raw.productId,
          name: raw.productName ?? raw.productoNombre ?? 'Producto del pedido',
          price: raw.unitPrice ?? raw.price ?? raw.total,
        }, 0),
        quantity: Number(raw.quantity ?? raw.cantidad ?? 1),
      }]

  const calculatedTotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const customerRaw = raw.customer ?? raw.cliente ?? raw.user ?? raw.usuario ?? {}
  const addressRaw = raw.address ?? raw.shippingAddress ?? raw.direccion ?? {}
  const shipmentRaw = raw.shipping ?? raw.shipment ?? raw.envio ?? {}

  return {
    ...raw,
    id: String(id),
    number: raw.number ?? raw.orderNumber ?? raw.numero ?? `SLX-${String(id).slice(0, 8).toUpperCase()}`,
    date: String(raw.date ?? raw.createdAt ?? raw.fechaCreacion ?? new Date().toISOString()).slice(0, 10),
    customer: {
      nombre: customerRaw.nombre ?? customerRaw.firstName ?? raw.customerName ?? raw.userName ?? 'Cliente',
      apellido: customerRaw.apellido ?? customerRaw.lastName ?? '',
      email: customerRaw.email ?? raw.email ?? '',
      telefono: customerRaw.telefono ?? customerRaw.phone ?? raw.phone ?? '',
    },
    address: {
      region: addressRaw.region ?? raw.region ?? '-',
      comuna: addressRaw.comuna ?? raw.comuna ?? '-',
      calle: addressRaw.calle ?? addressRaw.street ?? raw.street ?? '-',
      numero: addressRaw.numero ?? addressRaw.number ?? raw.streetNumber ?? '-',
      detalle: addressRaw.detalle ?? addressRaw.detail ?? raw.addressDetalle ?? '',
    },
    items,
    total: Number(raw.total ?? raw.totalAmount ?? raw.amount ?? calculatedTotal),
    status,
    paymentMethod: raw.paymentMethod ?? raw.metodoPago ?? 'webpay',
    shippingCost: Number(raw.shippingCost ?? raw.costoEnvio ?? raw.shipping?.cost ?? 0),
    shipping: normalizeShipment({ ...shipmentRaw, orderId: id, status: shipmentRaw.status ?? shipmentRaw.estado ?? status, address: shipmentRaw.address ?? addressRaw }, index),
  }
}

export function buildCategories(products = [], sourceCategories = []) {
  if (Array.isArray(sourceCategories) && sourceCategories.length > 0) {
    return sourceCategories.map(normalizeCategory).filter(category => category.active !== false)
  }

  const unique = new Map()
  products.forEach((product, index) => {
    const slug = product.category || slugify(product.categoryName || product.category || `categoria-${index + 1}`)
    const current = unique.get(slug)
    if (current) {
      unique.set(slug, {
        ...current,
        name: product.categoryName || current.name,
        imageUrl: product.categoryImageUrl || current.imageUrl,
      })
      return
    }

    unique.set(slug, {
      id: product.categoryId || `cat-${unique.size + 1}`,
      slug,
      name: product.categoryName || product.category || slug,
      imageUrl: product.categoryImageUrl || null,
      active: true,
    })
  })

  return [...unique.values()].map((category, index) => ({
    id: String(category.id || `cat-${index + 1}`),
    slug: category.slug,
    name: String(category.name).charAt(0).toUpperCase() + String(category.name).slice(1),
    imageUrl: category.imageUrl ?? placeholder(category.slug),
    active: category.active,
  }))
}
