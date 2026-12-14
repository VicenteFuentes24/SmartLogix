import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ShoppingBag, AlertTriangle, Clock, ArrowRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { StatCard } from '@/components/admin/StatCard'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { formatCLP } from '@/utils/format'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'

const chartData = [
  { d: 'Lun', v: 120000 }, { d: 'Mar', v: 180000 }, { d: 'Mié', v: 95000 },
  { d: 'Jue', v: 220000 }, { d: 'Vie', v: 310000 }, { d: 'Sáb', v: 280000 }, { d: 'Dom', v: 175000 },
]

function QuickLink({ to, label, icon: Icon }) {
  return <Link to={to} className="quick-link"><span className="quick-link-left"><Icon size={16} /> {label}</span><ArrowRight size={16} style={{ color: 'var(--muted-fg)' }} /></Link>
}

export default function Dashboard() {
  const [data, setData] = useState({ orders: [], products: [], totalSales: 0, lowStock: [], pending: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    smartLogixFacade.loadAdminDashboard()
      .then(result => alive && setData(result))
      .catch(err => alive && setError(err.message || 'No se pudo cargar el dashboard.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  if (loading) return <div>Cargando dashboard...</div>

  const { orders, products, totalSales, lowStock, pending } = data
  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    const key = date.toISOString().slice(0, 10)
    const label = new Intl.DateTimeFormat('es-CL', { weekday: 'short' }).format(date)
    const value = orders
      .filter(order => String(order.date ?? '').slice(0, 10) === key)
      .reduce((sum, order) => sum + Number(order.total ?? 0), 0)

    return { d: label, v: value }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Dashboard</h1>
        <p style={{ color: 'var(--muted-fg)', fontSize: '0.875rem' }}>Resumen general de ventas, pedidos y stock.</p>
        {error && <p className="error-msg">{error}</p>}
      </div>

      <div className="stat-grid">
        <StatCard label="Ventas totales" value={formatCLP(totalSales)} hint="Ventas registradas" accent="accent" />
        <StatCard label="Pedidos" value={orders.length} hint={`${pending.length} pendientes`} accent="primary" />
        <StatCard label="Stock bajo" value={lowStock.length} hint="Productos" accent="warning" />
        <StatCard label="Productos" value={products.length} accent="success" />
      </div>

      <div className="dashboard-grid">
        <section className="card p-5">
          <h2 className="font-bold mb-4">Ventas últimos 7 días</h2>
          <div style={{ height: '16rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="d" />
                <YAxis tickFormatter={v => `${v / 1000}k`} />
                <Tooltip formatter={v => formatCLP(v)} />
                <Bar dataKey="v" fill="var(--accent)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-bold mb-3">Accesos rápidos</h2>
          <QuickLink to="/admin/productos" label="Gestionar productos" icon={Package} />
          <QuickLink to="/admin/pedidos" label="Gestionar pedidos" icon={ShoppingBag} />
          <QuickLink to="/admin/stock" label="Gestionar stock" icon={AlertTriangle} />
          <QuickLink to="/admin/envios" label="Gestionar envíos" icon={Clock} />
        </section>
      </div>

      <section className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold">Últimos pedidos</h2>
          <Link to="/admin/pedidos" className="btn btn-outline btn-sm">Ver todos</Link>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead>
            <tbody>
              {orders.slice(0, 8).map(o => (
                <tr key={o.id}>
                  <td className="font-semibold">{o.number}</td>
                  <td>{o.customer.nombre} {o.customer.apellido}</td>
                  <td className="text-muted">{o.date}</td>
                  <td className="font-bold">{formatCLP(o.total)}</td>
                  <td><OrderStatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {lowStock.length > 0 && (
        <section className="low-stock-section">
          <h2><AlertTriangle size={16} /> Productos con stock bajo</h2>
          <div className="space-y-2 mt-3">
            {lowStock.map(p => <div key={p.id} className="low-stock-item"><span>{p.name}</span><strong>{p.stock} / mín. {p.minStock}</strong></div>)}
          </div>
        </section>
      )}
    </div>
  )
}
