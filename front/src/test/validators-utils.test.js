import { describe, expect, it } from 'vitest'
import { emptyAddress, formatAddress } from '../utils/addressFormat'
import { formatCLP } from '../utils/format'
import { ADDRESS_LIMITS, FIELD_LIMITS, onlyErrors, validateAddress, validators } from '../utils/validators'

describe('validators', () => {
  it.each([
    ['', 'El nombre es obligatorio'],
    ['A', 'El nombre debe tener al menos 2 caracteres'],
    ['A'.repeat(FIELD_LIMITS.name + 1), `El nombre no puede superar ${FIELD_LIMITS.name} caracteres`],
    ['Ana3', 'El nombre solo puede contener letras y espacios'],
    ['Ana María', ''],
  ])('validates names', (value, expected) => expect(validators.name(value)).toBe(expected))

  it('supports custom name labels', () => {
    expect(validators.name('', 'apellido')).toBe('El apellido es obligatorio')
  })

  it.each([
    ['', 'El correo es obligatorio'],
    [`a@b.cl${'x'.repeat(FIELD_LIMITS.email)}`, `El correo no puede superar ${FIELD_LIMITS.email} caracteres`],
    ['invalid', 'El correo debe tener un formato valido'],
    ['ana@example.com', ''],
  ])('validates email', (value, expected) => expect(validators.email(value)).toBe(expected))

  it.each([
    ['', false, ''],
    ['', true, 'El telefono es obligatorio'],
    ['1'.repeat(FIELD_LIMITS.phone + 1), false, `El telefono no puede superar ${FIELD_LIMITS.phone} caracteres`],
    ['123', false, 'Ingresa un telefono chileno valido'],
    ['+56 9 1234 5678', true, ''],
    ['912345678', true, ''],
  ])('validates Chilean phones', (value, required, expected) => {
    expect(validators.phone(value, required)).toBe(expected)
  })

  it.each([
    ['', 'La contrasena es obligatoria'],
    ['Aa1', 'La contrasena debe tener al menos 8 caracteres'],
    [`Aa1${'x'.repeat(FIELD_LIMITS.password)}`, `La contrasena no puede superar ${FIELD_LIMITS.password} caracteres`],
    ['lowercase1', 'La contrasena debe incluir una mayuscula'],
    ['UPPERCASE1', 'La contrasena debe incluir una minuscula'],
    ['NoNumbers', 'La contrasena debe incluir un numero'],
    ['Valid123', ''],
  ])('validates passwords', (value, expected) => expect(validators.password(value)).toBe(expected))

  it('validates confirmation and required fields', () => {
    expect(validators.confirmPassword('one', 'two')).toBe('Las contrasenas no coinciden')
    expect(validators.confirmPassword('same', 'same')).toBe('')
    expect(validators.required(' ', 'Región')).toBe('Región es obligatorio')
    expect(validators.required('valor', 'Región')).toBe('')
  })

  it.each([
    ['', 'El numero es obligatorio'],
    ['1'.repeat(ADDRESS_LIMITS.numero + 1), `El numero no puede superar ${ADDRESS_LIMITS.numero} caracteres`],
    ['12-3', 'Usa un numero valido, por ejemplo 123 o 123B'],
    ['123B', ''],
  ])('validates street numbers', (value, expected) => expect(validators.streetNumber(value)).toBe(expected))

  it('validates details, money and stock quantities', () => {
    expect(validators.detail('x'.repeat(ADDRESS_LIMITS.detalle + 1))).toContain('no puede superar')
    expect(validators.detail('Depto 2')).toBe('')
    expect(validators.positiveMoney(0, 'Precio')).toBe('Precio debe ser mayor a 0')
    expect(validators.positiveMoney('1000', 'Precio')).toBe('')
    expect(validators.nonNegativeInteger(1.5, 'Stock')).toBe('Stock debe ser 0 o mayor')
    expect(validators.nonNegativeInteger(11, 'Stock', 10)).toBe('Stock no puede superar 10')
    expect(validators.nonNegativeInteger(10, 'Stock', 10)).toBe('')
  })

  it('returns field errors for an empty or oversized address', () => {
    expect(validateAddress()).toMatchObject({
      region: 'La region es obligatoria',
      comuna: 'La comuna es obligatoria',
      calle: 'La calle es obligatoria',
      numero: 'El numero es obligatorio',
    })

    const errors = validateAddress({
      alias: 'x'.repeat(ADDRESS_LIMITS.alias + 1),
      region: 'x'.repeat(ADDRESS_LIMITS.region + 1),
      comuna: 'x'.repeat(ADDRESS_LIMITS.comuna + 1),
      calle: 'x'.repeat(ADDRESS_LIMITS.calle + 1),
      numero: '10',
      detalle: 'ok',
    })
    expect(onlyErrors(errors)).toEqual(expect.objectContaining({ alias: expect.any(String), region: expect.any(String), comuna: expect.any(String), calle: expect.any(String) }))
    expect(onlyErrors({ one: '', two: 'error' })).toEqual({ two: 'error' })
  })
})

describe('formatting helpers', () => {
  it('formats complete, aliased and missing addresses', () => {
    expect(formatAddress({ calle: 'Alameda', numero: 10, comuna: 'Santiago', region: 'RM', detalle: 'Depto 2' }))
      .toBe('Alameda 10 - Santiago, RM - Depto 2')
    expect(formatAddress({ street: 'Uno', number: '2', detail: 'Casa' })).toBe('Uno 2 - Casa')
    expect(formatAddress()).toBe('Direccion pendiente')
  })

  it('creates empty address models and formats Chilean currency', () => {
    expect(emptyAddress(true)).toEqual({ alias: '', region: '', comuna: '', calle: '', numero: '', detalle: '', defaultAddress: true })
    expect(formatCLP(12990)).toContain('12.990')
  })
})
