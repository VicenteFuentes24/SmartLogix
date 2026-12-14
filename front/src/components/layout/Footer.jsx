import { Link } from 'react-router-dom'
import { Facebook, Instagram, Twitter, Mail } from 'lucide-react'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <div className="footer-brand">
            <div className="navbar-logo">S</div>
            SmartLogix Store
          </div>
          <p>Tu tienda online moderna. Compra fácil, rápido y seguro.</p>
        </div>
        <div>
          <h4>Tienda</h4>
          <ul>
            <li><Link to="/productos">Productos</Link></li>
            <li><Link to="/carrito">Carrito</Link></li>
            <li><Link to="/mis-pedidos">Mis pedidos</Link></li>
          </ul>
        </div>
        <div>
          <h4>Ayuda</h4>
          <ul>
            <li>Envíos</li>
            <li>Devoluciones</li>
            <li>Términos y condiciones</li>
          </ul>
        </div>
        <div>
          <h4>Contacto</h4>
          <p className="flex items-center gap-2"><Mail size={16} /> hola@smartlogix.cl</p>
          <div className="footer-social">
            <Facebook size={20} /><Instagram size={20} /><Twitter size={20} />
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} SmartLogix Store. Todos los derechos reservados.
      </div>
    </footer>
  )
}
