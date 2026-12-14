import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { formatCLP } from '@/utils/format'
import { PRODUCT_LIMITS, onlyErrors, validators } from '@/utils/validators'

const EMPTY_FORM = {
  name: '',
  sku: '',
  price: '',
  stock: '',
  minimumStock: '',
  imageUrl: '',
  categoryId: '',
}

const EMPTY_CATEGORY_FORM = {
  name: '',
  imageUrl: '',
}

const invalidStyle = {
  borderColor: 'var(--destructive)',
  boxShadow: '0 0 0 3px oklch(0.6 0.24 27 / 15%)',
}

function toProductRequest(form) {
  return {
    name: form.name.trim(),
    sku: form.sku.trim(),
    price: Number(form.price),
    stock: Number(form.stock),
    minimumStock: Number(form.minimumStock),
    imageUrl: form.imageUrl.trim() || null,
    categoryId: form.categoryId || null,
  }
}

function validateUrl(value, label = 'La URL') {
  const clean = String(value || '').trim()
  if (!clean) return ''
  if (clean.length > PRODUCT_LIMITS.imageUrl) return `${label} no puede superar ${PRODUCT_LIMITS.imageUrl} caracteres`
  try {
    new URL(clean)
    return ''
  } catch {
    return 'Ingresa una URL válida'
  }
}

function validateProductForm(form) {
  const name = String(form.name || '').trim()
  const sku = String(form.sku || '').trim()

  return onlyErrors({
    name: validators.required(name, 'El nombre') || (name.length > PRODUCT_LIMITS.name ? `El nombre no puede superar ${PRODUCT_LIMITS.name} caracteres` : ''),
    sku: validators.required(sku, 'El SKU') || (sku.length > PRODUCT_LIMITS.sku ? `El SKU no puede superar ${PRODUCT_LIMITS.sku} caracteres` : ''),
    categoryId: validators.required(form.categoryId, 'La categoría'),
    price: validators.positiveMoney(form.price, 'El precio'),
    stock: validators.required(form.stock, 'El stock') || validators.nonNegativeInteger(form.stock, 'El stock', PRODUCT_LIMITS.stock),
    minimumStock: validators.required(form.minimumStock, 'El stock mínimo') || validators.nonNegativeInteger(form.minimumStock, 'El stock mínimo', PRODUCT_LIMITS.stock),
    imageUrl: validateUrl(form.imageUrl, 'La URL de imagen'),
  })
}

function validateCategoryForm(form) {
  const name = String(form.name || '').trim()
  return onlyErrors({
    name: validators.required(name, 'El nombre de la categoría') || (name.length > 80 ? 'El nombre no puede superar 80 caracteres' : ''),
    imageUrl: validateUrl(form.imageUrl, 'La URL de imagen de categoría'),
  })
}

function Field({ label, type = 'text', value, error, onChange, placeholder, min, max, step, maxLength }) {
  return (
    <div className="field">
      <label className="label">{label}</label>
      <input
        className="input"
        type={type}
        min={min}
        max={max}
        step={step}
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={error ? invalidStyle : undefined}
      />
      {error && <p className="error-msg">{error}</p>}
    </div>
  )
}

function ProductForm({ form, setForm, errors, setErrors, editing, saving, categories, onSubmit, onCancel }) {
  const up = key => event => {
    setForm(prev => ({ ...prev, [key]: event.target.value }))
    setErrors(prev => ({ ...prev, [key]: '' }))
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="font-bold">{editing ? 'Editar producto' : 'Agregar producto'}</h2>
        <button className="btn btn-ghost btn-icon" type="button" onClick={onCancel}><X size={16} /></button>
      </div>

      <form className="form-grid form-grid-2" onSubmit={onSubmit} noValidate>
        <Field label="Nombre" maxLength={PRODUCT_LIMITS.name} value={form.name} error={errors.name} onChange={up('name')} />
        <Field label="SKU" maxLength={PRODUCT_LIMITS.sku} value={form.sku} error={errors.sku} onChange={up('sku')} />
        <div className="field">
          <label className="label">Categoría</label>
          <select className="select" value={form.categoryId} onChange={up('categoryId')} style={errors.categoryId ? invalidStyle : undefined}>
            <option value="">Selecciona una categoría</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          {errors.categoryId && <p className="error-msg">{errors.categoryId}</p>}
        </div>
        <Field label="Precio" type="number" min="1" step="1" value={form.price} error={errors.price} onChange={up('price')} />
        <Field label="Stock" type="number" min="0" max={PRODUCT_LIMITS.stock} step="1" value={form.stock} error={errors.stock} onChange={up('stock')} />
        <Field label="Stock mínimo" type="number" min="0" max={PRODUCT_LIMITS.stock} step="1" value={form.minimumStock} error={errors.minimumStock} onChange={up('minimumStock')} />
        <Field label="URL de imagen" type="url" maxLength={PRODUCT_LIMITS.imageUrl} value={form.imageUrl} error={errors.imageUrl} onChange={up('imageUrl')} placeholder="https://..." />
        <div className="field form-grid-full">
          <label className="label">Preview</label>
          <div className="flex items-center gap-3">
            <img
              src={form.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80'}
              alt=""
              style={{ width: '5rem', height: '5rem', borderRadius: '0.5rem', objectFit: 'cover', border: '1px solid var(--border)' }}
            />
            <p className="text-sm text-muted">La imagen se mostrará en el catálogo.</p>
          </div>
        </div>
        <div className="form-grid-full flex justify-end gap-2">
          <button className="btn btn-outline" type="button" onClick={onCancel}>Cancelar</button>
          <button className="btn btn-accent" type="submit" disabled={saving}>
            {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear producto'}
          </button>
        </div>
      </form>
    </div>
  )
}

function CategoryForm({ form, setForm, errors, saving, onSubmit }) {
  const up = key => event => setForm(prev => ({ ...prev, [key]: event.target.value }))
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <ImagePlus size={18} />
        <h2 className="font-bold">Crear categoría</h2>
      </div>
      <form className="form-grid form-grid-2" onSubmit={onSubmit} noValidate>
        <Field label="Nombre de categoría" value={form.name} error={errors.name} onChange={up('name')} placeholder="Tecnología, Ropa, Hogar..." maxLength={80} />
        <Field label="Foto de categoría (URL)" type="url" value={form.imageUrl} error={errors.imageUrl} onChange={up('imageUrl')} placeholder="https://..." maxLength={PRODUCT_LIMITS.imageUrl} />
        <div className="field form-grid-full">
          <label className="label">Preview categoría</label>
          <img
            src={form.imageUrl || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=300&q=80'}
            alt=""
            style={{ width: '6rem', height: '4rem', borderRadius: '0.5rem', objectFit: 'cover', border: '1px solid var(--border)' }}
          />
        </div>
        <div className="form-grid-full flex justify-end">
          <button className="btn btn-outline" type="submit" disabled={saving}>
            {saving ? 'Creando...' : 'Crear categoría'}
          </button>
        </div>
      </form>
    </div>
  )
}

function DeactivateModal({ product, loading, onClose, onConfirm }) {
  if (!product) return null
  return (
    <div className="modal-overlay" role="presentation">
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="deactivate-product-title">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="deactivate-product-title" className="font-bold text-lg">Desactivar producto</h2>
            <p className="text-sm text-muted">El producto dejará de mostrarse como activo.</p>
          </div>
          <button className="btn btn-ghost btn-icon-sm" type="button" onClick={onClose} disabled={loading}><X size={14} /></button>
        </div>
        <div className="confirm-data">
          <strong>{product.name}</strong>
          <p>SKU: {product.sku || '-'}</p>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button className="btn btn-outline" type="button" onClick={onClose} disabled={loading}>Cancelar</button>
          <button className="btn btn-destructive" type="button" onClick={onConfirm} disabled={loading}>
            {loading ? 'Desactivando...' : 'Desactivar'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [categorySaving, setCategorySaving] = useState(false)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY_FORM)
  const [categoryErrors, setCategoryErrors] = useState({})
  const [deactivateTarget, setDeactivateTarget] = useState(null)
  const [deactivating, setDeactivating] = useState(false)

  const loadProducts = async () => {
    const data = await smartLogixFacade.listAdminProducts()
    setProducts(data)
  }

  const loadCategories = async () => {
    const data = await smartLogixFacade.listCategories()
    setCategories(data)
    return data
  }

  const loadData = async () => {
    const [productData, categoryData] = await Promise.all([
      smartLogixFacade.listAdminProducts(),
      smartLogixFacade.listCategories(),
    ])
    setProducts(productData)
    setCategories(categoryData)
  }

  useEffect(() => {
    let alive = true
    loadData()
      .catch(err => alive && setError(err.message || 'No se pudieron cargar los productos.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const filtered = products.filter(p =>
    (cat === 'all' || p.category === cat) &&
    p.name.toLowerCase().includes(q.toLowerCase())
  )

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ?? '' })
    setFormErrors({})
    setFormOpen(true)
  }

  const openEdit = product => {
    const categoryId = product.categoryId ?? categories.find(category => category.slug === product.category)?.id ?? ''
    setEditing(product)
    setForm({
      name: product.name ?? '',
      sku: product.sku ?? '',
      price: product.price ?? '',
      stock: product.stock ?? '',
      minimumStock: product.minStock ?? product.minimumStock ?? '',
      imageUrl: product.imageUrl ?? product.image ?? '',
      categoryId,
    })
    setFormErrors({})
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormErrors({})
  }

  const saveProduct = async event => {
    event.preventDefault()
    const nextErrors = validateProductForm(form)
    setFormErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      const request = toProductRequest(form)
      if (editing) {
        await smartLogixFacade.updateProduct(editing.id, request)
        toast.success('Producto actualizado')
      } else {
        await smartLogixFacade.createProduct(request)
        toast.success('Producto creado')
      }
      await loadProducts()
      closeForm()
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar el producto')
    } finally {
      setSaving(false)
    }
  }

  const saveCategory = async event => {
    event.preventDefault()
    const nextErrors = validateCategoryForm(categoryForm)
    setCategoryErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setCategorySaving(true)
    try {
      const created = await smartLogixFacade.createCategory({
        name: categoryForm.name.trim(),
        imageUrl: categoryForm.imageUrl.trim() || null,
      })
      await loadCategories()
      setCategoryForm(EMPTY_CATEGORY_FORM)
      setCategoryErrors({})
      setForm(prev => ({ ...prev, categoryId: prev.categoryId || created.id }))
      toast.success('Categoría creada')
    } catch (err) {
      toast.error(err.message || 'No se pudo crear la categoría')
    } finally {
      setCategorySaving(false)
    }
  }

  const confirmDeactivate = async () => {
    if (!deactivateTarget) return
    setDeactivating(true)
    try {
      await smartLogixFacade.deactivateProduct(deactivateTarget.id)
      await loadProducts()
      toast.success('Producto desactivado')
      setDeactivateTarget(null)
    } catch (err) {
      toast.error(err.message || 'No se pudo desactivar el producto')
    } finally {
      setDeactivating(false)
    }
  }

  if (loading) return <div>Cargando productos...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Productos</h1>
        <button className="btn btn-accent" type="button" onClick={openCreate}><Plus size={16} /> Agregar producto</button>
      </div>
      {error && <p className="error-msg">{error}</p>}

      <CategoryForm
        form={categoryForm}
        setForm={setCategoryForm}
        errors={categoryErrors}
        saving={categorySaving}
        onSubmit={saveCategory}
      />

      {formOpen && (
        <ProductForm
          form={form}
          setForm={setForm}
          errors={formErrors}
          setErrors={setFormErrors}
          editing={editing}
          saving={saving}
          categories={categories}
          onSubmit={saveProduct}
          onCancel={closeForm}
        />
      )}

      <div className="flex gap-3 flex-wrap">
        <div className="search-wrap" style={{ flex: 1, minWidth: '200px' }}>
          <Search className="search-icon" size={16} />
          <input className="input" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar..." />
        </div>
        <select className="select" style={{ width: '13rem' }} value={cat} onChange={e => setCat(e.target.value)}>
          <option value="all">Todas las categorías</option>
          {categories.map(category => <option key={category.id} value={category.slug}>{category.name}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>Imagen</th><th>Nombre</th><th>Categoría</th><th>SKU</th><th>Precio</th><th>Stock</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td><img src={p.image} alt="" style={{ width: '2.5rem', height: '2.5rem', borderRadius: '0.375rem', objectFit: 'cover' }} /></td>
                  <td className="font-semibold">{p.name}</td>
                  <td>{p.categoryName || p.category || '-'}</td>
                  <td>{p.sku || '-'}</td>
                  <td className="font-bold">{formatCLP(p.price)}</td>
                  <td>{p.stock}</td>
                  <td><span className={`badge ${p.active ? 'badge-success' : 'badge-default'}`}>{p.active ? 'Activo' : 'Inactivo'}</span></td>
                  <td>
                    <div className="flex gap-1">
                      <Link to={`/productos/${p.id}`} className="btn btn-ghost btn-icon"><Eye size={16} /></Link>
                      <button className="btn btn-ghost btn-icon" type="button" onClick={() => openEdit(p)}><Pencil size={16} /></button>
                      <button className="btn btn-ghost btn-icon" type="button" onClick={() => setDeactivateTarget(p)}><Trash2 size={16} style={{ color: 'var(--destructive)' }} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DeactivateModal
        product={deactivateTarget}
        loading={deactivating}
        onClose={() => !deactivating && setDeactivateTarget(null)}
        onConfirm={confirmDeactivate}
      />
    </div>
  )
}