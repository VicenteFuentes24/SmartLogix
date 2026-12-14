import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Package, Boxes, ShoppingBag, Truck, Users, Bell, Settings, Store, X } from 'lucide-react'

const items = [
  { to: '/admin',               label: 'Dashboard',      icon: LayoutDashboard, exact: true },
  { to: '/admin/productos',     label: 'Productos',      icon: Package },
  { to: '/admin/stock',         label: 'Stock',          icon: Boxes },
  { to: '/admin/pedidos',       label: 'Pedidos',        icon: ShoppingBag },
  { to: '/admin/envios',        label: 'Envíos',         icon: Truck },
  { to: '/admin/usuarios',      label: 'Usuarios',       icon: Users },
  { to: '/admin/notificaciones',label: 'Notificaciones', icon: Bell },
  { to: '/admin/configuracion', label: 'Configuración',  icon: Settings },
]

export function AdminSidebar({ open, onClose }) {
  const { pathname } = useLocation()
  const isActive = (to, exact) => exact ? pathname === to : pathname === to || pathname.startsWith(to + '/')

  return (
    <>
      <div className={`admin-sidebar-overlay${open ? ' open' : ''}`} onClick={onClose} />
      <aside className={`admin-sidebar${open ? ' open' : ''}`}>
        <div className="admin-sidebar-head">
          <Link to="/" className="admin-sidebar-brand" onClick={onClose}>
            <div className="navbar-logo">S</div>
            <div className="admin-sidebar-brand-text">
              <div className="name">SmartLogix</div>
              <div className="sub">Admin Panel</div>
            </div>
          </Link>
          <button className="btn btn-ghost btn-icon admin-sidebar-close" onClick={onClose}><X size={18} /></button>
        </div>

        <nav className="admin-nav">
          {items.map(it => (
            <Link key={it.to} to={it.to} onClick={onClose}
              className={`admin-nav-item${isActive(it.to, it.exact) ? ' active' : ''}`}>
              <it.icon size={16} /> {it.label}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <Link to="/" className="admin-nav-item">
            <Store size={16} /> Volver a la tienda
          </Link>
        </div>
      </aside>
    </>
  )
}
