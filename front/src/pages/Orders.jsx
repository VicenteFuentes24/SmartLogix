import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { formatCLP } from '@/utils/format'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    smartLogixFacade.loadOrdersForCurrentUser()
      .then(data => alive && setOrders(data))
      .catch(err => alive && setError(err.message || 'No se pudieron cargar los pedidos.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  if (loading) return <div className="page text-center">Cargando pedidos...</div>
  if (error) return <div className="page text-center"><p className="error-msg">{error}</p></div>
  if (orders.length === 0) return <div className="page"><EmptyState icon={ShoppingBag} title="Sin pedidos aún" /></div>

  return (
    <div className="page">
      <div className="page-header"><h1>Mis pedidos</h1></div>
      <div className="orders-list">
        {orders.map(o => (
          <div key={o.id} className="order-row">
            <div style={{ flex: 1 }}>
              <div className="order-row-main">
                <strong>{o.number}</strong>
                <OrderStatusBadge status={o.status} />
              </div>
              <p className="order-row-meta">{o.date} · {o.items.length} productos</p>
            </div>
            <div className="order-row-total">{formatCLP(o.total)}</div>
            <Link to={`/mis-pedidos/${o.id}`} className="btn btn-outline btn-sm">Ver detalle</Link>
          </div>
        ))}
      </div>
    </div>
  )
}
