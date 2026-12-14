const styleMap = {
  pendiente:  'badge badge-default',
  pagado:     'badge badge-accent-soft',
  preparando: 'badge badge-warning-soft',
  enviado:    'badge badge-accent',
  entregado:  'badge badge-success',
  cancelado:  'badge badge-destructive',
}
const labelMap = {
  pendiente: 'Pendiente', pagado: 'Pagado', preparando: 'Preparando',
  enviado: 'Enviado', entregado: 'Entregado', cancelado: 'Cancelado',
}

export function OrderStatusBadge({ status }) {
  return <span className={styleMap[status] || 'badge badge-default'}>{labelMap[status] || status}</span>
}
