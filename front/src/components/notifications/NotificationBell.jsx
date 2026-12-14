import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck, Package, CreditCard, ShoppingBag, Truck } from 'lucide-react'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { useAuth } from '@/store/authStore'
import { toast } from 'sonner'

const icons = {
  pedido: ShoppingBag,
  stock: Package,
  pago: CreditCard,
  envio: Truck,
}

export function NotificationBell({ compact = false }) {
  const user = useAuth(s => s.user)
  const [open, setOpen] = useState(false)
  const [count, setCount] = useState(0)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const ref = useRef(null)

  const loadCount = async () => {
    if (!user) return
    try {
      const unreadCount = await smartLogixFacade.countUnreadNotifications()
      setCount(unreadCount)
    } catch {
      setCount(0)
    }
  }

  const loadNotifications = async () => {
    if (!user) return
    setLoading(true)
    setError('')
    try {
      const data = await smartLogixFacade.listUnreadNotifications()
      setNotifications(data)
      await loadCount()
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las notificaciones.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let alive = true
    if (!user) {
      setCount(0)
      setNotifications([])
      return undefined
    }

    smartLogixFacade.countUnreadNotifications()
      .then(value => alive && setCount(value))
      .catch(() => alive && setCount(0))

    const interval = window.setInterval(() => {
      smartLogixFacade.countUnreadNotifications()
        .then(value => alive && setCount(value))
        .catch(() => alive && setCount(0))
    }, 30000)

    return () => {
      alive = false
      window.clearInterval(interval)
    }
  }, [user?.id])

  useEffect(() => {
    const handler = event => {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  if (!user) return null

  const toggleOpen = async () => {
    const nextOpen = !open
    setOpen(nextOpen)
    if (nextOpen) {
      await loadNotifications()
    }
  }

  const markAsRead = async notification => {
    if (!notification?.id) return
    try {
      await smartLogixFacade.markNotificationAsRead(notification.id)
      setNotifications(prev => prev.filter(item => item.id !== notification.id))
      setCount(prev => Math.max(prev - 1, 0))
    } catch (err) {
      toast.error(err.message || 'No se pudo marcar como leída')
    }
  }

  const markAllAsRead = async () => {
    try {
      await smartLogixFacade.markAllNotificationsAsRead()
      setNotifications([])
      setCount(0)
    } catch (err) {
      toast.error(err.message || 'No se pudieron marcar como leídas')
    }
  }

  return (
    <div className={`notification-bell${open ? ' open' : ''}${compact ? ' compact' : ''}`} ref={ref}>
      <button className="btn btn-ghost btn-icon notification-bell-trigger" type="button" onClick={toggleOpen} aria-label="Notificaciones">
        <Bell size={20} />
        {count > 0 && <span className="notification-badge">{count > 99 ? '99+' : count}</span>}
      </button>

      {open && (
        <div className="notification-dropdown">
          <div className="notification-dropdown-head">
            <div>
              <p className="font-semibold">Notificaciones</p>
              <p className="text-xs text-muted">{count} sin leer</p>
            </div>
            <button className="btn btn-ghost btn-icon-sm" type="button" onClick={markAllAsRead} disabled={count === 0} title="Marcar todas como leídas">
              <CheckCheck size={16} />
            </button>
          </div>

          {loading && <p className="notification-empty">Cargando...</p>}
          {error && <p className="error-msg px-4">{error}</p>}
          {!loading && !error && notifications.length === 0 && (
            <p className="notification-empty">No tienes notificaciones pendientes.</p>
          )}

          {!loading && !error && notifications.map(notification => {
            const Icon = icons[notification.type] ?? Bell
            return (
              <button key={notification.id} className="notification-row" type="button" onClick={() => markAsRead(notification)}>
                <span className="notif-icon"><Icon size={15} /></span>
                <span className="notification-row-body">
                  <span className="notification-row-title">{notification.title}</span>
                  <span className="notification-row-message">{notification.message}</span>
                  <span className="notification-row-date">{notification.date}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
