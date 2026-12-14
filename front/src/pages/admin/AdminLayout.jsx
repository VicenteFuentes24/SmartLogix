import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { AdminHeader }  from '@/components/admin/AdminHeader'

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  return (
    <div className="admin-layout">
      <AdminSidebar open={open} onClose={() => setOpen(false)} />
      <div className="admin-main">
        <AdminHeader onMenu={() => setOpen(true)} />
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
