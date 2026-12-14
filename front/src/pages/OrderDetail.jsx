import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { formatCLP } from '@/utils/format'
import { formatAddress } from '@/utils/addressFormat'

export default function OrderDetail() {
  const { id } = useParams()
  const [o, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    smartLogixFacade.getOrderById(id)
      .then(data => alive && setOrder(data))
      .catch(err => alive && setError(err.message || 'Pedido no encontrado.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [id])

  if (loading) return <div className="page text-center">Cargando pedido...</div>
  if (!o) return <div className="page text-center">{error || 'Pedido no encontrado.'}</div>

  const subtotal = o.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const customerName = `${o.customer?.nombre ?? 'Cliente'} ${o.customer?.apellido ?? ''}`.trim()
  const paymentLabel = o.paymentMethod === 'transferencia' ? 'Transferencia bancaria' : 'Webpay'

  return (
    <div className="page" style={{ maxWidth: '48rem' }}>
      <nav className="breadcrumb mb-6">
        <Link to="/mis-pedidos">Mis pedidos</Link>
        <ChevronRight size={12} className="breadcrumb-sep" />
        <span>{o.number}</span>
      </nav>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>{o.number}</h1>
        <OrderStatusBadge status={o.status} />
      </div>

      <div className="space-y-4">
        <div className="card p-5">
          <h2 className="font-bold mb-3">Cliente</h2>
          <p className="text-sm">{customerName}</p>
          <p className="text-sm text-muted">{o.customer?.email || '-'} - {o.customer?.telefono || '-'}</p>
        </div>
        <div className="card p-5">
          <h2 className="font-bold mb-3">Direccion de envio</h2>
          <p className="text-sm">{formatAddress(o.address)}</p>
        </div>
        <div className="card p-5">
          <h2 className="font-bold mb-3">Envío</h2>
          <p className="text-sm">Transportista: <strong>{o.shipping?.carrier || 'Pendiente de asignacion'}</strong></p>
          <p className="text-sm">Codigo de seguimiento: <strong>{o.shipping?.trackingCode || 'Pendiente de asignacion'}</strong></p>
          <p className="text-sm text-muted mt-1">Costo de envio: {o.shippingCost > 0 ? formatCLP(o.shippingCost) : 'Gratis'}</p>
          <p className="text-sm text-muted">Pago: {paymentLabel}</p>
        </div>
        <div className="card p-5">
          <h2 className="font-bold mb-3">Productos</h2>
          <div className="space-y-3">
            {o.items.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-3">
                <img src={product.image} alt={product.name} style={{ width: '3rem', height: '3rem', borderRadius: '0.5rem', objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <p className="text-sm font-semibold">{product.name}</p>
                  <p className="text-xs text-muted">{quantity} x {formatCLP(product.price)}</p>
                </div>
                <strong>{formatCLP(product.price * quantity)}</strong>
              </div>
            ))}
          </div>
          <div className="divider my-4" />
          <div className="summary-row"><span>Subtotal productos</span><span>{formatCLP(subtotal)}</span></div>
          <div className="summary-row"><span>Envío</span><span>{o.shippingCost > 0 ? formatCLP(o.shippingCost) : 'Gratis'}</span></div>
          <div className="flex justify-between font-bold text-lg mt-2">
            <span>Total</span><span>{formatCLP(o.total)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
