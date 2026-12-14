import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'

export default function PaymentSuccess() {
  const [sp] = useSearchParams()
  const n    = sp.get('n') || 'SLX-0000'
  return (
    <div className="payment-result-page">
      <div className="result-icon success"><CheckCircle2 size={40} /></div>
      <h1>¡Pago exitoso!</h1>
      <p>Tu pedido ha sido confirmado y está siendo procesado.</p>
      <p className="order-num">Pedido {n}</p>
      <div className="result-actions">
        <Link to="/mis-pedidos" className="btn btn-accent">Ver mis pedidos</Link>
        <Link to="/" className="btn btn-outline">Seguir comprando</Link>
      </div>
    </div>
  )
}
