import { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, PackageOpen, X } from 'lucide-react'
import { ProductCard } from '@/components/products/ProductCard'
import { EmptyState }  from '@/components/common/EmptyState'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'

export default function Products() {
  const [sp] = useSearchParams()
  const location = useLocation()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedCats, setSelectedCats] = useState(sp.get('cat') ? [sp.get('cat')] : [])
  const [query, setQuery] = useState(sp.get('q') ?? '')
  const [minP] = useState(0)
  const [maxP, setMaxP] = useState(100000)
  const [onlyAvail, setOnlyAvail] = useState(false)
  const [sort, setSort] = useState('featured')
  const [filterOpen, setFilterOpen] = useState(false)

  useEffect(() => {
    const next = new URLSearchParams(location.search)
    setSelectedCats(next.get('cat') ? [next.get('cat')] : [])
    setQuery(next.get('q') ?? '')
  }, [location.search])
  useEffect(() => {
    let alive = true
    smartLogixFacade.loadCatalog()
      .then(data => {
        if (!alive) return
        setProducts(data.products)
        setCategories(data.categories)
        const highest = Math.max(...data.products.map(p => p.price), 100000)
        setMaxP(highest)
      })
      .catch(err => alive && setError(err.message || 'No pudimos cargar los productos.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const filtered = useMemo(() => {
    let res = products.filter(p => p.active)
    if (selectedCats.length) res = res.filter(p => selectedCats.includes(p.category))
    if (query.trim()) res = res.filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
    res = res.filter(p => p.price >= minP && p.price <= maxP)
    if (onlyAvail) res = res.filter(p => p.stock > 0)
    if (sort === 'price-asc') res = [...res].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') res = [...res].sort((a, b) => b.price - a.price)
    if (sort === 'name') res = [...res].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'featured') res = [...res].sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    return res
  }, [products, selectedCats, query, minP, maxP, onlyAvail, sort])

  const toggleCat = slug => setSelectedCats(p => p.includes(slug) ? p.filter(x => x !== slug) : [...p, slug])

  const Filters = (
    <>
      <div className="filter-group">
        <h4>Categorías</h4>
        {categories.length === 0 && <p className="text-sm text-muted">Sin categorías desde inventario.</p>}
        {categories.map(c => (
          <label key={c.id} className="filter-check-item">
            <input type="checkbox" className="checkbox" checked={selectedCats.includes(c.slug)} onChange={() => toggleCat(c.slug)} />
            {c.name}
          </label>
        ))}
      </div>
      <div className="filter-group">
        <h4>Precio</h4>
        <input type="range" className="range-input" min={0} max={1000000} step={1000} value={maxP} onChange={e => setMaxP(Number(e.target.value))} />
        <div className="price-range">
          <span>${minP.toLocaleString('es-CL')}</span>
          <span>${maxP.toLocaleString('es-CL')}</span>
        </div>
      </div>
      <div className="filter-group">
        <label className="filter-check-item">
          <input type="checkbox" className="checkbox" checked={onlyAvail} onChange={e => setOnlyAvail(e.target.checked)} />
          Solo con stock
        </label>
      </div>
    </>
  )

  if (loading) return <div className="page text-center">Cargando productos...</div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Catálogo</h1>
        <p>{filtered.length} productos disponibles</p>
        {error && <p className="error-msg">{error}</p>}
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <Search className="search-icon" size={16} />
          <input className="input" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar producto..." />
        </div>
        <select className="select" style={{ width: '14rem' }} value={sort} onChange={e => setSort(e.target.value)}>
          <option value="featured">Destacados</option>
          <option value="price-asc">Precio: menor a mayor</option>
          <option value="price-desc">Precio: mayor a menor</option>
          <option value="name">Nombre A-Z</option>
        </select>
        <button className="btn btn-outline md-hide" onClick={() => setFilterOpen(true)}>
          <SlidersHorizontal size={16} /> Filtros
        </button>
      </div>

      <div className={`filter-drawer-overlay${filterOpen ? ' open' : ''}`} onClick={() => setFilterOpen(false)} />
      <div className={`filter-drawer${filterOpen ? ' open' : ''}`}>
        <div className="filter-drawer-head">
          <h3>Filtros</h3>
          <button className="btn btn-ghost btn-icon" onClick={() => setFilterOpen(false)}><X size={18} /></button>
        </div>
        {Filters}
      </div>

      <div className="products-layout">
        <aside className="filters-aside">{Filters}</aside>
        <div>
          {filtered.length === 0
            ? <EmptyState icon={PackageOpen} title="Sin resultados" description="Prueba ajustar los filtros o vuelve a intentarlo en unos momentos." />
            : <div className="products-grid">{filtered.map(p => <ProductCard key={p.id} product={p} />)}</div>
          }
        </div>
      </div>
    </div>
  )
}
