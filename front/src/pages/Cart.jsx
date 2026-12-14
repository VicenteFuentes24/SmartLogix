import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCart } from '@/store/cartStore'
import { formatCLP } from '@/utils/format'
import { EmptyState } from '@/components/common/EmptyState'

export default function Cart() {
  const { items, setQty, remove, total } = useCart()
  const t = total()

  if (items.length === 0) {
    return (
      <div className="page">
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '2rem' }}>Mi carrito</h1>
        <EmptyState
          icon={ShoppingBag}
          title="Tu carrito está vacío"
          description="Agrega productos para comenzar tu compra."
          action={<Link to="/productos" className="btn btn-accent">Ver productos</Link>}
        />
      </div>
    )
  }

  const shipping = t > 25000 ? 0 : 3990

  return (
    <div className="page">
      <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '2rem' }}>Mi carrito ({items.length})</h1>
      <div className="cart-layout">
        <div className="space-y-4">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="cart-item">
              <Link to={`/productos/${product.id}`}>
                <img src={product.image} alt={product.name} className="cart-item-img" />
              </Link>
              <div className="cart-item-info">
                <Link to={`/productos/${product.id}`}><h3 className="cart-item-name line-clamp-1">{product.name}</h3></Link>
                <p className="cart-item-cat">{product.categoryName || product.category}</p>
                <p className="cart-item-price">{formatCLP(product.price)}</p>
              </div>
              <div className="cart-item-actions">
                <button className="btn btn-ghost btn-icon" onClick={() => remove(product.id)} aria-label="Eliminar">
                  <Trash2 size={16} style={{ color: 'var(--destructive)' }} />
                </button>
                <div className="qty-sm">
                  <button onClick={() => setQty(product.id, quantity - 1)}><Minus size={12} /></button>
                  <span>{quantity}</span>
                  <button onClick={() => setQty(product.id, quantity + 1)}><Plus size={12} /></button>
                </div>
                <p className="cart-item-subtotal">{formatCLP(product.price * quantity)}</p>
              </div>
            </div>
          ))}
        </div>

        <aside className="order-summary">
          <h3>Resumen</h3>
          <div className="space-y-2">
            <div className="summary-row"><span>Subtotal</span><span>{formatCLP(t)}</span></div>
            <div className="summary-row"><span>Envío</span><span>{shipping === 0 ? 'Gratis' : formatCLP(shipping)}</span></div>
          </div>
          <div className="divider my-4" />
          <div className="summary-total"><span>Total</span><span>{formatCLP(t + shipping)}</span></div>
          <Link to="/checkout" className="btn btn-accent btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem' }}>
            Ir a pagar <ArrowRight size={16} />
          </Link>
          <Link to="/productos" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
            Continuar comprando
          </Link>
        </aside>
      </div>
    </div>
  )
}
