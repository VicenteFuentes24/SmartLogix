import { Link } from 'react-router-dom'
import { ShoppingCart, Eye } from 'lucide-react'
import { useCart } from '@/store/cartStore'
import { formatCLP } from '@/utils/format'
import { toast } from 'sonner'

export function ProductCard({ product }) {
  const add     = useCart(s => s.add)
  const lowStock = product.stock > 0 && product.stock <= product.minStock
  const noStock  = product.stock === 0

  return (
    <div className="product-card">
      <Link to={`/productos/${product.id}`} className="product-card-img">
        <img src={product.image} alt={product.name} loading="lazy" />
        {noStock  && <span className="product-card-badge badge badge-destructive">Sin stock</span>}
        {!noStock && lowStock && <span className="product-card-badge badge badge-warning">Últimas unidades</span>}
        {product.featured && !lowStock && !noStock && <span className="product-card-badge badge badge-accent">Destacado</span>}
      </Link>

      <div className="product-card-body">
        <div>
          <h3 className="product-card-name line-clamp-2">{product.name}</h3>
          <p className="product-card-cat">{product.categoryName || product.category}</p>
        </div>
        <div className="product-card-price-row">
          <span className="product-card-price">{formatCLP(product.price)}</span>
          <span className="product-card-stock">{product.stock} disp.</span>
        </div>
        <div className="product-card-actions">
          <Link to={`/productos/${product.id}`} className="btn btn-outline btn-sm">
            <Eye size={15} /> Ver
          </Link>
          <button
            className="btn btn-accent btn-sm"
            disabled={noStock}
            onClick={() => { add(product); toast.success('Agregado al carrito') }}
          >
            <ShoppingCart size={15} /> Agregar
          </button>
        </div>
      </div>
    </div>
  )
}
