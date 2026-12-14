export function formatAddress(address = {}) {
  const street = [address.calle ?? address.street, address.numero ?? address.number]
    .map(value => String(value || '').trim())
    .filter(Boolean)
    .join(' ')
  const area = [address.comuna, address.region]
    .map(value => String(value || '').trim())
    .filter(Boolean)
    .join(', ')
  const detail = String(address.detalle ?? address.detail ?? '').trim()
  return [street, area, detail].filter(Boolean).join(' - ') || 'Direccion pendiente'
}

export function emptyAddress(defaultAddress = false) {
  return {
    alias: '',
    region: '',
    comuna: '',
    calle: '',
    numero: '',
    detalle: '',
    defaultAddress,
  }
}
