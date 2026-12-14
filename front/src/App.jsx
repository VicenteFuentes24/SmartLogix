import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import PublicLayout from './components/layout/PublicLayout'
import AdminLayout  from './pages/admin/AdminLayout'
import { useAuth } from '@/store/authStore'

import Home           from './pages/Home'
import Products        from './pages/Products'
import ProductDetail   from './pages/ProductDetail'
import Cart            from './pages/Cart'
import Checkout        from './pages/Checkout'
import Login           from './pages/Login'
import Register        from './pages/Register'
import Orders          from './pages/Orders'
import OrderDetail     from './pages/OrderDetail'
import Profile         from './pages/Profile'
import PaymentSuccess  from './pages/PaymentSuccess'
import PaymentFailed   from './pages/PaymentFailed'
import RecoverPassword from './pages/RecoverPassword'
import TrackOrder      from './pages/TrackOrder'

import Dashboard       from './pages/admin/Dashboard'
import AdminProducts   from './pages/admin/AdminProducts'
import AdminOrders     from './pages/admin/AdminOrders'
import AdminOrderDetail from './pages/admin/AdminOrderDetail'
import Stock           from './pages/admin/Stock'
import Shipments       from './pages/admin/Shipments'
import Users           from './pages/admin/Users'
import Notifications   from './pages/admin/Notifications'
import Config          from './pages/admin/Config'

function RequireAuth() {
  const user = useAuth(s => s.user)
  const bootstrapped = useAuth(s => s.bootstrapped)
  if (!bootstrapped) return <div className="page text-center">Validando sesion...</div>
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

function RequireAdmin() {
  const user = useAuth(s => s.user)
  const bootstrapped = useAuth(s => s.bootstrapped)
  if (!bootstrapped) return <div className="page text-center">Validando permisos...</div>
  if (!user) return <Navigate to="/login" replace />
  return user?.role === 'ADMIN' ? <Outlet /> : <Navigate to="/" replace />
}

export default function App() {
  const refreshProfile = useAuth(s => s.refreshProfile)

  useEffect(() => {
    refreshProfile()
  }, [refreshProfile])

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/"                         element={<Home />} />
          <Route path="/productos"                element={<Products />} />
          <Route path="/productos/:id"            element={<ProductDetail />} />
          <Route path="/carrito"                  element={<Cart />} />
          <Route path="/login"                    element={<Login />} />
          <Route path="/registro"                 element={<Register />} />
          <Route path="/pago/exitoso"             element={<PaymentSuccess />} />
          <Route path="/pago/rechazado"           element={<PaymentFailed />} />
          <Route path="/recuperar-password"       element={<RecoverPassword />} />

          <Route element={<RequireAuth />}>
            <Route path="/checkout"               element={<Checkout />} />
            <Route path="/mis-pedidos"            element={<Orders />} />
            <Route path="/mis-pedidos/:id"        element={<OrderDetail />} />
            <Route path="/perfil"                 element={<Profile />} />
            <Route path="/seguimiento/:id"        element={<TrackOrder />} />
          </Route>
        </Route>

        {/* Admin */}
        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index                          element={<Dashboard />} />
            <Route path="productos"               element={<AdminProducts />} />
            <Route path="pedidos"                 element={<AdminOrders />} />
            <Route path="pedidos/:id"             element={<AdminOrderDetail />} />
            <Route path="stock"                   element={<Stock />} />
            <Route path="envios"                  element={<Shipments />} />
            <Route path="usuarios"                element={<Users />} />
            <Route path="notificaciones"          element={<Notifications />} />
            <Route path="configuracion"           element={<Config />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
