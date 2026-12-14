import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'

export default function TrackOrder() {
  const { id } = useParams()
  const [o, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    smartLogixFacade.trackOrder(id)
      .then(data => alive && setOrder(data))
      .catch(() => alive && setOrder(null))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [id])

  if (loading) return <div className="page text-center">Cargando seguimiento...</div>

  if (!o) return (
    <div className="page text-center">
      <p>Pedido no encontrado.</p>
      <Link to="/" className="btn btn-accent mt-4" style={{ marginTop: '1rem' }}>Volver al inicio</Link>
    </div>
  )

  const shipmentStatus = o.shipping.status
  const steps = [
    { label: 'Pedido recibido', done: true },
    { label: 'En preparación', done: ['preparando', 'enviado', 'entregado'].includes(shipmentStatus) },
    { label: 'En camino', done: ['enviado', 'entregado'].includes(shipmentStatus) },
    { label: 'Entregado', done: shipmentStatus === 'entregado' },
  ]

  return (
    <div className="page" style={{ maxWidth: '40rem' }}>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>Seguimiento</h1>
      <div className="flex items-center gap-2 mb-8">
        <strong>{o.number}</strong>
        <OrderStatusBadge status={o.status} />
      </div>
      <div className="card p-6">
        <p className="text-sm text-muted mb-1">Transportista: <strong style={{ color: 'var(--foreground)' }}>{o.shipping.carrier}</strong></p>
        <p className="text-sm text-muted mb-6">Código: <strong style={{ color: 'var(--foreground)' }}>{o.shipping.trackingCode}</strong></p>
        <div className="space-y-4">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-4">
              <div style={{
                width: '1.25rem', height: '1.25rem', borderRadius: '9999px', flexShrink: 0,
                background: s.done ? 'var(--success)' : 'var(--border)', display: 'grid', placeItems: 'center'
              }}>
                {s.done && <span style={{ color: 'white', fontSize: '0.625rem', fontWeight: 900 }}>✓</span>}
              </div>
              <span className={s.done ? 'font-semibold' : 'text-muted'} style={{ fontSize: '0.875rem' }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
