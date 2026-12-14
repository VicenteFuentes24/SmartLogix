import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ShoppingCart, Search, User as UserIcon, Menu, X, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react'
import { useCart }  from '@/store/cartStore'
import { useAuth }  from '@/store/authStore'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { NotificationBell } from '@/components/notifications/NotificationBell'

export function Navbar() {
  const count   = useCart(s => s.count())
  const user    = useAuth(s => s.user)
  const logout  = useAuth(s => s.logout)
  const navigate  = useNavigate()
  const location  = useLocation()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [catOpen,    setCatOpen]    = useState(false)
  const [userOpen,   setUserOpen]   = useState(false)
  const [query,      setQuery]      = useState('')
  const [categories, setCategories] = useState([])

  const catRef  = useRef(null)
  const userRef = useRef(null)

  useEffect(() => {
    let alive = true
    smartLogixFacade.loadCatalog()
      .then(data => alive && setCategories(data.categories))
      .catch(() => alive && setCategories([]))
    return () => { alive = false }
  }, [])

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = e => {
      if (catRef.current  && !catRef.current.contains(e.target))  setCatOpen(false)
      if (userRef.current && !userRef.current.contains(e.target))  setUserOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Close mobile on navigation
  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  const isActive = path => location.pathname === path ? 'active' : ''

  const handleSearch = e => {
    if (e.key === 'Enter' && query.trim()) {
      navigate(`/productos?q=${encodeURIComponent(query.trim())}`)
      setQuery('')
    }
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <div className="navbar-logo">S</div>
          <span>SmartLogix</span>
        </Link>

        {/* Desktop nav */}
        <nav className="navbar-nav">
          <Link to="/" className={isActive('/')}>Inicio</Link>
          <Link to="/productos" className={isActive('/productos')}>Productos</Link>

          {/* Categories dropdown */}
          <div className={`dropdown${catOpen ? ' open' : ''}`} ref={catRef}>
            <button className="dropdown-trigger flex items-center gap-1" onClick={() => setCatOpen(o => !o)}>
              Categorías <ChevronDown size={14} />
            </button>
            <div className="dropdown-menu">
              {categories.map(c => (
                <Link key={c.id} className="dropdown-item" to={`/productos?cat=${c.slug}`} onClick={() => setCatOpen(false)}>
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        {/* Search */}
        <div className="navbar-search">
          <div className="search-wrap w-full">
            <Search className="search-icon" size={16} />
            <input
              className="input"
              placeholder="Buscar productos..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleSearch}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="navbar-actions">
          {user && <NotificationBell />}

          <Link to="/carrito" className="cart-btn">
            <button className="btn btn-ghost btn-icon" aria-label="Carrito">
              <ShoppingCart size={20} />
            </button>
            {count > 0 && <span className="cart-badge">{count}</span>}
          </Link>

          {user ? (
            <div className={`dropdown${userOpen ? ' open' : ''}`} ref={userRef}>
              <button className="btn btn-ghost btn-icon" onClick={() => setUserOpen(o => !o)} aria-label="Cuenta">
                <UserIcon size={20} />
              </button>
              <div className="dropdown-menu right">
                <div className="dropdown-label">
                  {user.nombre} {user.apellido}
                  <div className="sub">{user.email}</div>
                </div>
                <Link className="dropdown-item" to="/perfil"      onClick={() => setUserOpen(false)}>Mi perfil</Link>
                <Link className="dropdown-item" to="/mis-pedidos" onClick={() => setUserOpen(false)}>Mis pedidos</Link>
                {user.role === 'ADMIN' && (
                  <Link className="dropdown-item flex items-center gap-2" to="/admin" onClick={() => setUserOpen(false)}>
                    <LayoutDashboard size={16} /> Panel admin
                  </Link>
                )}
                <div className="dropdown-sep" />
                <button className="dropdown-item flex items-center gap-2" onClick={() => { logout(); setUserOpen(false) }}>
                  <LogOut size={16} /> Cerrar sesión
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/registro" className="btn btn-outline btn-sm">Registrarse</Link>
              <Link to="/login"    className="btn btn-accent  btn-sm">Ingresar</Link>
            </div>
          )}

          {/* Hamburger */}
          <button className="btn btn-ghost btn-icon lg-hide navbar-hamburger" onClick={() => setMobileOpen(o => !o)}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`navbar-mobile-menu${mobileOpen ? ' open' : ''}`}>
        <nav className="navbar-mobile-nav">
          <Link to="/">Inicio</Link>
          <Link to="/productos">Productos</Link>
          {user && <Link to="/mis-pedidos">Mis pedidos</Link>}
          {user && <Link to="/perfil">Mi perfil</Link>}
          {user?.role === 'ADMIN' && <Link to="/admin">Panel admin</Link>}
          {user
            ? <button className="btn btn-ghost" style={{ justifyContent: 'flex-start', padding: '0.5rem 0' }} onClick={logout}>Cerrar sesión</button>
            : <>
                <Link to="/login">Ingresar</Link>
                <Link to="/registro">Registrarse</Link>
              </>
          }
        </nav>
        <div className="navbar-mobile-cats">
          {categories.map(c => (
            <Link key={c.id} to={`/productos?cat=${c.slug}`}>{c.name}</Link>
          ))}
        </div>
      </div>
    </header>
  )
}

