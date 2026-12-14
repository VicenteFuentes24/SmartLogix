import { Link } from 'react-router-dom'
import { XCircle } from 'lucide-react'

export default function PaymentFailed() {
  return (
    <div className="payment-result-page">
      <div className="result-icon failed"><XCircle size={40} /></div>
      <h1>Pago rechazado</h1>
      <p>No pudimos procesar tu pago. Intenta con otro método o vuelve a intentarlo.</p>
      <div className="result-actions">
        <Link to="/checkout" className="btn btn-accent">Intentar de nuevo</Link>
        <Link to="/carrito" className="btn btn-outline">Volver al carrito</Link>
      </div>
    </div>
  )
}
