import { Menu } from 'lucide-react'
import { useAuth } from '@/store/authStore'
import { NotificationBell } from '@/components/notifications/NotificationBell'

export function AdminHeader({ onMenu }) {
  const user = useAuth(s => s.user)
  return (
    <header className="admin-header">
      <button className="btn btn-ghost btn-icon lg-hide" onClick={onMenu}><Menu size={20} /></button>
      <span className="admin-header-title">Panel administrativo</span>
      <div className="admin-header-right">
        <NotificationBell compact />
        <div className="flex items-center gap-2">
          <div className="admin-avatar">{user?.nombre?.[0] ?? 'A'}</div>
          <div className="admin-user-info">
            <div className="name">{user?.nombre ?? 'Admin'}</div>
            <div className="role">{user?.role ?? 'ADMIN'}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
