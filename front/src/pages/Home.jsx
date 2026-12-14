import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Truck, ShieldCheck, Boxes, Headphones, ArrowRight, Sparkles } from 'lucide-react'
import { ProductCard } from '@/components/products/ProductCard'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'

const benefits = [
  { icon: Truck,       title: 'Envío rápido',        desc: 'Despacho en 24-72h a todo el país' },
  { icon: ShieldCheck, title: 'Pago seguro',         desc: 'Webpay y transferencia con respaldo' },
  { icon: Boxes,       title: 'Stock actualizado',   desc: 'Disponibilidad actualizada' },
  { icon: Headphones,  title: 'Soporte cercano',     desc: 'Te ayudamos por chat y correo' },
]

const fallbackCategoryImages = [
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
]

function randomPick(items, limit) {
  return [...items]
    .sort(() => Math.random() - 0.5)
    .slice(0, limit)
}

export default function Home() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])

  useEffect(() => {
    let alive = true
    smartLogixFacade.loadCatalog()
      .then(data => {
        if (!alive) return
        setProducts(randomPick(data.products.filter(p => p.active), 6))
        setCategories(randomPick(data.categories.filter(c => c.active !== false), 5))
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  const featured = products

  return (
    <div>
      <section className="hero">
        <div className="hero-inner">
          <div>
            <span className="hero-tag"><Sparkles size={14} /> Tienda online SmartLogix</span>
            <h1>Compra fácil, <br /><span className="hero-gradient-text">rápido y seguro.</span></h1>
            <p>Compra productos seleccionados con seguimiento de pedidos y stock actualizado.</p>
            <div className="hero-actions">
              <Link to="/productos" className="btn btn-accent btn-lg">
                Ver productos <ArrowRight size={16} />
              </Link>
              <Link to="/registro" className="btn btn-outline-white btn-lg">
                Crear cuenta
              </Link>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-blob" />
            <div className="hero-grid">
              {featured.slice(0, 4).map((p, i) => (
                <div key={p.id} className="hero-grid-item" style={{ transform: i % 2 ? 'translateY(2rem)' : 'none' }}>
                  <img src={p.image} alt={p.name} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Categorías destacadas</h2>
            <p>Explora productos por categoría.</p>
          </div>
        </div>
        <div className="cat-grid">
          {categories.map((category, index) => (
            <Link key={category.id} to={`/productos?cat=${category.slug}`} className="cat-card" style={{
              backgroundImage: `url(${category.imageUrl || fallbackCategoryImages[index % fallbackCategoryImages.length]})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}>
              <div style={{
                position: 'absolute', inset: 0, borderRadius: 'inherit',
                background: 'linear-gradient(160deg, oklch(0.15 0.04 265 / 0.5) 0%, oklch(0.15 0.04 265 / 0.72) 100%)',
              }} />
              <span className="cat-card-num" style={{ position: 'relative', color: 'oklch(0.95 0.01 250 / 70%)' }}>0{index + 1}</span>
              <span className="cat-card-name" style={{ color: '#fff', textShadow: '0 1px 6px oklch(0 0 0 / 50%)' }}>{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="section-head">
          <div>
            <h2>Productos destacados</h2>
            <p>Seis productos al azar para descubrir hoy.</p>
          </div>
          <Link to="/productos">Ver todos →</Link>
        </div>
        {featured.length > 0
          ? <div className="products-grid">{featured.map(p => <ProductCard key={p.id} product={p} />)}</div>
          : <p className="text-sm text-muted">Pronto verás productos disponibles.</p>
        }
      </section>

      <section className="section">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
          {benefits.map(b => (
            <div key={b.title} className="benefit-card">
              <div className="benefit-icon"><b.icon size={20} /></div>
              <h3>{b.title}</h3>
              <p>{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: '0' }}>
        <div className="cta-block">
          <div className="cta-blob" />
          <h2 style={{ fontSize: '2rem', fontWeight: 900, maxWidth: '32rem', position: 'relative' }}>
            Encuentra lo que necesitas en SmartLogix
          </h2>
          <p style={{ marginTop: '0.75rem', color: 'oklch(0.99 0 0 / 80%)', maxWidth: '28rem', position: 'relative' }}>
            Explora nuestras categorías, agrega tus productos favoritos y recibe actualizaciones de tu pedido en cada etapa.
          </p>
          <div className="hero-actions" style={{ position: 'relative' }}>
            <Link to="/productos" className="btn btn-accent btn-lg">Explorar tienda</Link>
            <Link to="/registro" className="btn btn-outline-white btn-lg">Crear cuenta</Link>
          </div>
        </div>
      </section>
    </div>
  )
}