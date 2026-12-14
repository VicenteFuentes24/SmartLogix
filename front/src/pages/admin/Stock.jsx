import { useEffect, useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { toast } from 'sonner'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { PRODUCT_LIMITS } from '@/utils/validators'

function validateMovement(value, product) {
  const clean = String(value || '').trim()
  if (!clean) return 'Ingresa el movimiento de stock'
  const number = Number(clean)
  if (!Number.isInteger(number)) return 'El movimiento debe ser un numero entero'
  if (number === 0) return 'El movimiento no puede ser 0'
  if (Math.abs(number) > PRODUCT_LIMITS.stock) return `El movimiento no puede superar ${PRODUCT_LIMITS.stock} unidades`
  const projectedStock = (product.stock ?? 0) + number
  if (projectedStock < 0) return 'El stock no puede quedar negativo'
  if (projectedStock > PRODUCT_LIMITS.stock) return `El stock no puede superar ${PRODUCT_LIMITS.stock} unidades`
  return ''
}

function StockModal({ product, value, error, saving, onChange, onClose, onSubmit }) {
  if (!product) return null
  const projectedStock = Number.isInteger(Number(value)) ? product.stock + Number(value) : product.stock

  return (
    <div className="modal-overlay" role="presentation">
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="stock-modal-title">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="stock-modal-title" className="font-bold text-lg">Ajustar stock</h2>
            <p className="text-sm text-muted">{product.name}</p>
          </div>
          <button className="btn btn-ghost btn-icon-sm" type="button" onClick={onClose} disabled={saving}><X size={14} /></button>
        </div>

        <div className="confirm-data mb-4">
          <p>Stock actual: <strong>{product.stock}</strong></p>
          <p>Stock resultante: <strong>{projectedStock}</strong></p>
        </div>

        <form onSubmit={onSubmit} noValidate>
          <div className="field">
            <label className="label">Movimiento</label>
            <input
              className="input"
              type="number"
              step="1"
              max={PRODUCT_LIMITS.stock}
              min={-PRODUCT_LIMITS.stock}
              placeholder="Ej: 10 o -2"
              value={value}
              onChange={event => onChange(event.target.value)}
              style={error ? { borderColor: 'var(--destructive)', boxShadow: '0 0 0 3px oklch(0.6 0.24 27 / 15%)' } : undefined}
              autoFocus
            />
            {error && <p className="error-msg">{error}</p>}
            <p className="text-xs text-muted mt-2">Usa positivo para sumar stock y negativo para restar.</p>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button className="btn btn-outline" type="button" onClick={onClose} disabled={saving}>Cancelar</button>
            <button className="btn btn-accent" type="submit" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar movimiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Stock() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalProduct, setModalProduct] = useState(null)
  const [movement, setMovement] = useState('')
  const [movementError, setMovementError] = useState('')
  const [saving, setSaving] = useState(false)

  const loadProducts = async () => {
    const updated = await smartLogixFacade.listAdminProducts()
    setProducts(updated)
  }

  useEffect(() => {
    let alive = true
    smartLogixFacade.listAdminProducts()
      .then(data => alive && setProducts(data))
      .catch(() => toast.error('No se pudo cargar el stock'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const openAdjust = product => {
    setModalProduct(product)
    setMovement('')
    setMovementError('')
  }

  const closeModal = () => {
    if (saving) return
    setModalProduct(null)
    setMovement('')
    setMovementError('')
  }

  const submitMovement = async event => {
    event.preventDefault()
    const message = validateMovement(movement, modalProduct)
    setMovementError(message)
    if (message) return

    setSaving(true)
    try {
      await smartLogixFacade.adjustStock(modalProduct.id, Number(movement))
      await loadProducts()
      setModalProduct(null)
      setMovement('')
      setMovementError('')
      toast.success('Stock actualizado')
    } catch (error) {
      toast.error(error.message || 'No se pudo ajustar el stock')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div>Cargando stock...</div>

  return (
    <div className="space-y-6">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Gestion de stock</h1>
      <div className="card overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>Producto</th><th>Stock actual</th><th>Minimo</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {products.map(p => {
                const out = p.stock === 0
                const low = !out && p.stock <= p.minStock
                return (
                  <tr key={p.id} style={{ background: out ? 'oklch(0.6 0.24 27 / 5%)' : low ? 'oklch(0.78 0.17 75 / 5%)' : '' }}>
                    <td>
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt="" style={{ width: '2.5rem', height: '2.5rem', borderRadius: '0.375rem', objectFit: 'cover' }} />
                        <span className="font-semibold">{p.name}</span>
                      </div>
                    </td>
                    <td className="font-bold">{p.stock}</td>
                    <td>{p.minStock}</td>
                    <td>
                      {out
                        ? <span className="badge badge-destructive">Sin stock</span>
                        : low
                          ? <span className="badge badge-warning"><AlertTriangle size={11} /> Bajo</span>
                          : <span className="badge badge-success">Disponible</span>
                      }
                    </td>
                    <td><button className="btn btn-outline btn-sm" type="button" onClick={() => openAdjust(p)}>Ajustar</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <StockModal
        product={modalProduct}
        value={movement}
        error={movementError}
        saving={saving}
        onChange={value => {
          setMovement(value)
          setMovementError('')
        }}
        onClose={closeModal}
        onSubmit={submitMovement}
      />
    </div>
  )
}
