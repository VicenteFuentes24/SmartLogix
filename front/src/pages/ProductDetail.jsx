import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Minus, Plus, ShoppingCart, AlertTriangle, ChevronRight } from 'lucide-react'
import { useCart } from '@/store/cartStore'
import { formatCLP } from '@/utils/format'
import { ProductCard } from '@/components/products/ProductCard'
import { toast } from 'sonner'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'

export default function ProductDetail() {
  const { id } = useParams()
  const add = useCart(s => s.add)
  const [qty, setQty] = useState(1)
  const [activeImg, setActiveImg] = useState(null)
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setLoading(true)
    smartLogixFacade.getProductDetail(id)
      .then(data => {
        if (!alive) return
        setProduct(data?.product ?? null)
        setRelated(data?.related ?? [])
      })
      .catch(err => alive && setError(err.message || 'No se pudo cargar el producto.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [id])

  if (loading) return <div className="page text-center">Cargando producto...</div>

  if (!product) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: '5rem' }}>
        <p>{error || 'Producto no encontrado.'}</p>
        <Link to="/productos" className="btn btn-accent mt-4" style={{ marginTop: '1rem' }}>Ver catálogo</Link>
      </div>
    )
  }

  const img = activeImg || product.image
  const gallery = product.gallery?.length ? [product.image, ...product.gallery.filter(g => g !== product.image)] : [product.image]
  const lowStock = product.stock > 0 && product.stock <= product.minStock

  return (
    <div className="page">
      <nav className="breadcrumb">
        <Link to="/">Inicio</Link>
        <ChevronRight size={12} className="breadcrumb-sep" />
        <Link to="/productos">Productos</Link>
        <ChevronRight size={12} className="breadcrumb-sep" />
        <span>{product.name}</span>
      </nav>

      <div className="product-detail">
        <div>
          <div className="product-gallery-main"><img src={img} alt={product.name} /></div>
          {gallery.length > 1 && (
            <div className="product-gallery-thumbs">
              {gallery.map((g, i) => (
                <button key={i} className={`gallery-thumb${img === g ? ' active' : ''}`} onClick={() => setActiveImg(g)}>
                  <img src={g} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-info">
          <span className="badge badge-outline" style={{ textTransform: 'capitalize' }}>{product.categoryName || product.category}</span>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.75rem' }}>{product.name}</h1>
          <div className="product-price">{formatCLP(product.price)}</div>
          <p className="product-desc">{product.description}</p>

          {lowStock && <div className="alert alert-warning"><AlertTriangle size={16} /> ¡Quedan solo {product.stock} unidades!</div>}
          {product.stock === 0 && <div className="alert alert-danger">Sin stock disponible</div>}

          <div className="flex items-center gap-4 mt-6">
            <div className="qty-control">
              <button onClick={() => setQty(q => Math.max(1, q - 1))}><Minus size={16} /></button>
              <span>{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}><Plus size={16} /></button>
            </div>
            <span className="text-sm text-muted">{product.stock} disponibles</span>
          </div>

          <button
            className="btn btn-accent btn-lg mt-6"
            style={{ width: '100%', justifyContent: 'center' }}
            disabled={product.stock === 0}
            onClick={() => { add(product, qty); toast.success(`${qty} × ${product.name} agregado`) }}
          >
            <ShoppingCart size={20} /> Agregar al carrito
          </button>
        </div>
      </div>

      {related.length > 0 && (
        <div className="related-section">
          <h2>Productos relacionados</h2>
          <div className="related-grid">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  )
}
