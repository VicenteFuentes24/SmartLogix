const namePattern = /^[\p{L} ]+$/u
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^(\+56\s?9\s?\d{4}\s?\d{4}|\+569\d{8}|9\d{8})$/
const streetNumberPattern = /^[0-9]+[A-Za-z]?$/

export const FIELD_LIMITS = {
  name: 80,
  lastname: 80,
  email: 120,
  password: 72,
  phone: 20,
  address: 200,
}

export const ADDRESS_LIMITS = {
  alias: 60,
  region: 80,
  comuna: 80,
  calle: 120,
  numero: 20,
  detalle: 200,
}

export const PRODUCT_LIMITS = {
  name: 120,
  sku: 60,
  stock: 999999,
  imageUrl: 1000,
}

export const validators = {
  name(value, label = 'nombre') {
    const clean = String(value || '').trim()
    if (!clean) return `El ${label} es obligatorio`
    if (clean.length < 2) return `El ${label} debe tener al menos 2 caracteres`
    if (clean.length > FIELD_LIMITS.name) return `El ${label} no puede superar ${FIELD_LIMITS.name} caracteres`
    if (!namePattern.test(clean)) return `El ${label} solo puede contener letras y espacios`
    return ''
  },

  email(value) {
    const clean = String(value || '').trim()
    if (!clean) return 'El correo es obligatorio'
    if (clean.length > FIELD_LIMITS.email) return `El correo no puede superar ${FIELD_LIMITS.email} caracteres`
    if (!emailPattern.test(clean)) return 'El correo debe tener un formato valido'
    return ''
  },

  phone(value, required = false) {
    const clean = String(value || '').trim()
    if (!clean) return required ? 'El telefono es obligatorio' : ''
    if (clean.length > FIELD_LIMITS.phone) return `El telefono no puede superar ${FIELD_LIMITS.phone} caracteres`
    if (!phonePattern.test(clean)) return 'Ingresa un telefono chileno valido'
    return ''
  },

  password(value) {
    const clean = String(value || '')
    if (!clean) return 'La contrasena es obligatoria'
    if (clean.length < 8) return 'La contrasena debe tener al menos 8 caracteres'
    if (clean.length > FIELD_LIMITS.password) return `La contrasena no puede superar ${FIELD_LIMITS.password} caracteres`
    if (!/[A-Z]/.test(clean)) return 'La contrasena debe incluir una mayuscula'
    if (!/[a-z]/.test(clean)) return 'La contrasena debe incluir una minuscula'
    if (!/\d/.test(clean)) return 'La contrasena debe incluir un numero'
    return ''
  },

  confirmPassword(value, password) {
    if (String(value || '') !== String(password || '')) return 'Las contrasenas no coinciden'
    return ''
  },

  required(value, label) {
    return String(value || '').trim() ? '' : `${label} es obligatorio`
  },

  streetNumber(value) {
    const clean = String(value || '').trim()
    if (!clean) return 'El numero es obligatorio'
    if (clean.length > ADDRESS_LIMITS.numero) return `El numero no puede superar ${ADDRESS_LIMITS.numero} caracteres`
    if (!streetNumberPattern.test(clean)) return 'Usa un numero valido, por ejemplo 123 o 123B'
    return ''
  },

  detail(value) {
    const clean = String(value || '').trim()
    if (clean.length > ADDRESS_LIMITS.detalle) return `El detalle no puede superar ${ADDRESS_LIMITS.detalle} caracteres`
    return ''
  },

  positiveMoney(value, label) {
    const number = Number(value)
    if (!Number.isFinite(number) || number <= 0) return `${label} debe ser mayor a 0`
    return ''
  },

  nonNegativeInteger(value, label, max = null) {
    const number = Number(value)
    if (!Number.isInteger(number) || number < 0) return `${label} debe ser 0 o mayor`
    if (max !== null && number > max) return `${label} no puede superar ${max}`
    return ''
  },
}

export function validateAddress(data = {}) {
  const calle = String(data.calle || '').trim()
  const region = String(data.region || '').trim()
  const comuna = String(data.comuna || '').trim()

  return {
    alias: String(data.alias || '').trim().length > ADDRESS_LIMITS.alias ? `El alias no puede superar ${ADDRESS_LIMITS.alias} caracteres` : '',
    region: !region ? 'La region es obligatoria' : region.length > ADDRESS_LIMITS.region ? `La region no puede superar ${ADDRESS_LIMITS.region} caracteres` : '',
    comuna: !comuna ? 'La comuna es obligatoria' : comuna.length > ADDRESS_LIMITS.comuna ? `La comuna no puede superar ${ADDRESS_LIMITS.comuna} caracteres` : '',
    calle: !calle ? 'La calle es obligatoria' : calle.length > ADDRESS_LIMITS.calle ? `La calle no puede superar ${ADDRESS_LIMITS.calle} caracteres` : '',
    numero: validators.streetNumber(data.numero),
    detalle: validators.detail(data.detalle),
  }
}

export function onlyErrors(errors = {}) {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message))
}
