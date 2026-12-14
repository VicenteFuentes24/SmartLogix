import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { formatCLP } from '@/utils/format'
import { formatAddress } from '@/utils/addressFormat'

const STATUSES = ['pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado']

export default function AdminOrderDetail() {
  const { id } = useParams()
  const [o, setOrder] = useState(null)
  const [nextStatus, setNextStatus] = useState('pendiente')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    smartLogixFacade.getOrderById(id)
      .then(data => {
        if (!alive) return
        setOrder(data)
        setNextStatus(data.status)
      })
      .catch(() => alive && setOrder(null))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [id])

  const updateStatus = async () => {
    try {
      const updated = await smartLogixFacade.updateOrderStatus(id, nextStatus)
      setOrder(updated)
      toast.success('Estado actualizado')
    } catch (error) {
      toast.error(error.message || 'No se pudo actualizar el pedido')
    }
  }

  if (loading) return <div>Cargando pedido...</div>
  if (!o) return <div>Pedido no encontrado.</div>

  const subtotal = o.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const customerName = `${o.customer?.nombre ?? 'Cliente'} ${o.customer?.apellido ?? ''}`.trim()
  const paymentLabel = o.paymentMethod === 'transferencia' ? 'Transferencia bancaria' : 'Webpay'

  return (
    <div className="space-y-6" style={{ maxWidth: '52rem' }}>
      <nav className="breadcrumb">
        <Link to="/admin/pedidos">Pedidos</Link>
        <ChevronRight size={12} className="breadcrumb-sep" />
        <span>{o.number}</span>
      </nav>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{o.number}</h1>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={o.status} />
          <select className="select" style={{ width: '11rem' }} value={nextStatus} onChange={e => setNextStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s}</option>)}
          </select>
          <button className="btn btn-accent btn-sm" type="button" onClick={updateStatus}>Actualizar</button>
        </div>
      </div>

      <div className="profile-grid">
        <div className="card p-5 space-y-1">
          <h2 className="font-bold mb-2">Cliente</h2>
          <p className="text-sm font-semibold">{customerName}</p>
          <p className="text-sm text-muted">{o.customer?.email || '-'}</p>
          <p className="text-sm text-muted">{o.customer?.telefono || '-'}</p>
        </div>
        <div className="card p-5">
          <h2 className="font-bold mb-2">Envío</h2>
          <p className="text-sm">{formatAddress(o.address)}</p>
          <p className="text-sm mt-2">Transportista: <strong>{o.shipping?.carrier || 'Pendiente de asignacion'}</strong></p>
          <p className="text-sm text-muted">Tracking: {o.shipping?.trackingCode || 'Pendiente de asignacion'}</p>
          <p className="text-sm text-muted">Costo: {o.shippingCost > 0 ? formatCLP(o.shippingCost) : 'Gratis'}</p>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="font-bold mb-4">Productos del pedido</h2>
        <div className="space-y-3">
          {o.items.map(({ product, quantity }) => (
            <div key={product.id} className="flex items-center gap-3">
              <img src={product.image} alt={product.name} style={{ width: '3rem', height: '3rem', borderRadius: '0.5rem', objectFit: 'cover' }} />
              <div style={{ flex: 1 }}>
                <p className="font-semibold text-sm">{product.name}</p>
                <p className="text-xs text-muted capitalize">{product.categoryName || product.category} - {quantity} unid.</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm">{formatCLP(product.price * quantity)}</p>
                <p className="text-xs text-muted">{formatCLP(product.price)} c/u</p>
              </div>
            </div>
          ))}
        </div>
        <div className="divider my-4" />
        <div className="summary-row"><span>Subtotal productos</span><span>{formatCLP(subtotal)}</span></div>
        <div className="summary-row"><span>Envío</span><span>{o.shippingCost > 0 ? formatCLP(o.shippingCost) : 'Gratis'}</span></div>
        <div className="flex justify-between font-bold text-lg mt-2">
          <span>Total</span><span>{formatCLP(o.total)}</span>
        </div>
        <p className="text-sm text-muted mt-1">Pago: {paymentLabel}</p>
      </div>
    </div>
  )
}
