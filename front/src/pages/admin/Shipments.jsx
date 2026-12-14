import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { formatAddress } from '@/utils/addressFormat'

const labels = { pendiente: 'Pendiente', preparando: 'Preparando', enviado: 'En camino', entregado: 'Entregado' }
const tone = { pendiente: 'badge-default', preparando: 'badge-warning', enviado: 'badge-accent', entregado: 'badge-success' }
const statuses = Object.keys(labels)
const pending = value => {
  const clean = String(value || '').trim()
  return !clean || clean === '-' ? 'Pendiente de asignacion' : clean
}

export default function Shipments() {
  const [shipments, setShipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    smartLogixFacade.listShipments()
      .then(data => alive && setShipments(data))
      .catch(err => alive && setError(err.message || 'No se pudieron cargar los envios.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const updateStatus = async (shipment, status) => {
    try {
      const updated = await smartLogixFacade.updateShipmentStatus(shipment.id, status)
      setShipments(prev => prev.map(item => item.id === shipment.id ? updated : item))
      toast.success('Envío actualizado')
    } catch (err) {
      toast.error(err.message || 'No se pudo actualizar el envio')
    }
  }

  if (loading) return <div>Cargando envios...</div>

  return (
    <div className="space-y-6">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Envíos</h1>
      {error && <p className="error-msg">{error}</p>}
      <div className="card overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>Pedido</th><th>Direccion</th><th>Transportista</th><th>Tracking</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {shipments.map(s => (
                <tr key={s.id}>
                  <td className="font-semibold">{s.orderNumber}</td>
                  <td className="text-muted" style={{ fontSize: '0.8125rem', minWidth: '14rem' }}>{formatAddress(s.address)}</td>
                  <td>{pending(s.carrier)}</td>
                  <td style={{ fontSize: '0.8125rem', fontFamily: 'monospace' }}>{pending(s.trackingCode)}</td>
                  <td><span className={`badge ${tone[s.status] ?? 'badge-default'}`}>{labels[s.status] ?? s.status}</span></td>
                  <td>
                    <select className="select" value={s.status} onChange={e => updateStatus(s, e.target.value)}>
                      {statuses.map(item => <option key={item} value={item}>{labels[item]}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
