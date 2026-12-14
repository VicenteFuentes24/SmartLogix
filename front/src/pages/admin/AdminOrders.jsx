import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { formatCLP } from '@/utils/format'

const STATUSES = ['pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado']

function customerName(order) {
  return `${order.customer?.nombre ?? 'Cliente'} ${order.customer?.apellido ?? ''}`.trim()
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    smartLogixFacade.listAdminOrders()
      .then(data => alive && setOrders(data))
      .catch(err => alive && setError(err.message || 'No se pudieron cargar los pedidos.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const filtered = orders.filter(o => {
    const query = q.toLowerCase()
    return (status === 'all' || o.status === status) &&
      (o.number.toLowerCase().includes(query) ||
        customerName(o).toLowerCase().includes(query) ||
        String(o.customer?.email ?? '').toLowerCase().includes(query))
  })

  if (loading) return <div>Cargando pedidos...</div>

  return (
    <div className="space-y-6">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Pedidos</h1>
      {error && <p className="error-msg">{error}</p>}

      <div className="flex gap-3 flex-wrap">
        <div className="search-wrap" style={{ flex: 1, minWidth: '200px' }}>
          <Search className="search-icon" size={16} />
          <input className="input" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar pedido o cliente" />
        </div>
        <select className="select" style={{ width: '12rem' }} value={status} onChange={e => setStatus(e.target.value)}>
          <option value="all">Todos los estados</option>
          {STATUSES.map(s => <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o.id}>
                  <td className="font-semibold">{o.number}</td>
                  <td>
                    <p className="font-semibold">{customerName(o)}</p>
                    <p className="text-xs text-muted">{o.customer?.email || '-'}</p>
                  </td>
                  <td className="text-muted">{o.date}</td>
                  <td className="font-bold">{formatCLP(o.total)}</td>
                  <td><OrderStatusBadge status={o.status} /></td>
                  <td><Link to={`/admin/pedidos/${o.id}`} className="btn btn-outline btn-sm">Ver</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
