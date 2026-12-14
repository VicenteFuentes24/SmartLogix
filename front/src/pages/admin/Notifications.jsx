import { useEffect, useState } from 'react'
import { Bell, Package, CreditCard, ShoppingBag, Truck, CheckCheck } from 'lucide-react'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { toast } from 'sonner'

const icons = { pedido: ShoppingBag, stock: Package, pago: CreditCard, envio: Truck }

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadNotifications = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await smartLogixFacade.listAllNotificationsForAdmin()
      setNotifications(data)
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las notificaciones.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  const markRead = async notification => {
    if (notification.read) return
    try {
      const updated = await smartLogixFacade.markNotificationAsRead(notification.id)
      setNotifications(prev => prev.map(item => item.id === notification.id ? updated : item))
    } catch (err) {
      toast.error(err.message || 'No se pudo marcar como leída')
    }
  }

  const markAllRead = async () => {
    try {
      await smartLogixFacade.markAllNotificationsAsRead()
      await loadNotifications()
      toast.success('Notificaciones marcadas como leídas')
    } catch (err) {
      toast.error(err.message || 'No se pudieron marcar como leídas')
    }
  }

  if (loading) return <div>Cargando notificaciones...</div>

  return (
    <div className="space-y-6" style={{ maxWidth: '48rem' }}>
      <div className="flex items-center justify-between gap-3">
        <h1 className="flex items-center gap-2" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
          <Bell size={22} /> Notificaciones
        </h1>
        <button className="btn btn-outline btn-sm flex items-center gap-2" type="button" onClick={markAllRead} disabled={!notifications.some(n => !n.read)}>
          <CheckCheck size={16} /> Marcar todas como leídas
        </button>
      </div>

      {error && <p className="error-msg">{error}</p>}

      {!error && notifications.length === 0 && (
        <div className="card p-4 text-muted">No hay notificaciones registradas todavía.</div>
      )}

      <div>
        {notifications.map(n => {
          const Icon = icons[n.type] ?? Package
          return (
            <div key={n.id} className={`notif-item${!n.read ? ' unread' : ''}`} onClick={() => markRead(n)} role="button" tabIndex={0}>
              <div className="notif-icon"><Icon size={16} /></div>
              <div className="notif-body">
                <div className="notif-title-row">
                  <p className="notif-title">{n.title}</p>
                  {!n.read && <div className="notif-dot" />}
                </div>
                <p className="notif-msg">{n.message}</p>
                <p className="notif-date">{n.date}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}