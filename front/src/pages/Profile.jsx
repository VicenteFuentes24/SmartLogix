import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Pencil, Plus, Star, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/store/authStore'
import { OrderStatusBadge } from '@/components/orders/OrderStatusBadge'
import { AddressForm } from '@/components/address/AddressForm'
import { formatCLP } from '@/utils/format'
import { emptyAddress, formatAddress } from '@/utils/addressFormat'
import { FIELD_LIMITS, onlyErrors, validateAddress, validators } from '@/utils/validators'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'

function Row({ label, value }) {
  return <div className="profile-row"><span>{label}</span><span>{value}</span></div>
}

export default function Profile() {
  const user = useAuth(s => s.user)
  const updateMyPhone = useAuth(s => s.updateMyPhone)
  const [orders, setOrders] = useState([])
  const [addresses, setAddresses] = useState([])
  const [addressLoading, setAddressLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [addressForm, setAddressForm] = useState(emptyAddress())
  const [addressErrors, setAddressErrors] = useState({})
  const [savingAddress, setSavingAddress] = useState(false)
  const [phoneEditing, setPhoneEditing] = useState(false)
  const [phoneForm, setPhoneForm] = useState(user?.phone ?? '')
  const [phoneError, setPhoneError] = useState('')
  const [savingPhone, setSavingPhone] = useState(false)

  const loadAddresses = async () => {
    const data = await smartLogixFacade.listMyAddresses()
    setAddresses(data)
  }

  useEffect(() => {
    smartLogixFacade.loadOrdersForCurrentUser().then(data => setOrders(data.slice(0, 3))).catch(() => {})
    let alive = true
    smartLogixFacade.listMyAddresses()
      .then(data => alive && setAddresses(data))
      .catch(() => toast.error('No se pudieron cargar tus direcciones'))
      .finally(() => alive && setAddressLoading(false))
    return () => { alive = false }
  }, [])

  if (!user) return (
    <div className="page text-center">
      Debes iniciar sesion. <Link to="/login" style={{ color: 'var(--accent)' }}>Ingresar</Link>
    </div>
  )

  const openPhoneEdit = () => {
    setPhoneForm(user.phone ?? '')
    setPhoneError('')
    setPhoneEditing(true)
  }

  const cancelPhoneEdit = () => {
    setPhoneForm(user.phone ?? '')
    setPhoneError('')
    setPhoneEditing(false)
  }

  const savePhone = async event => {
    event.preventDefault()
    const message = validators.phone(phoneForm, false)
    setPhoneError(message)
    if (message) return

    setSavingPhone(true)
    try {
      await updateMyPhone(phoneForm.trim())
      toast.success('Telefono actualizado')
      setPhoneEditing(false)
    } catch (error) {
      toast.error(error.message || 'No se pudo actualizar el telefono')
    } finally {
      setSavingPhone(false)
    }
  }

  const openCreate = () => {
    setEditingId(null)
    setAddressForm(emptyAddress(addresses.length === 0))
    setAddressErrors({})
    setFormOpen(true)
  }

  const openEdit = address => {
    setEditingId(address.id)
    setAddressForm({
      alias: address.alias ?? '',
      region: address.region ?? '',
      comuna: address.comuna ?? '',
      calle: address.calle ?? '',
      numero: address.numero ?? '',
      detalle: address.detalle ?? '',
      defaultAddress: Boolean(address.defaultAddress),
    })
    setAddressErrors({})
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingId(null)
    setAddressForm(emptyAddress())
    setAddressErrors({})
  }

  const saveAddress = async event => {
    event.preventDefault()
    const nextErrors = onlyErrors(validateAddress(addressForm))
    setAddressErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSavingAddress(true)
    try {
      if (editingId) {
        await smartLogixFacade.updateAddress(editingId, addressForm)
        toast.success('Direccion actualizada')
      } else {
        await smartLogixFacade.createAddress(addressForm)
        toast.success('Direccion creada')
      }
      await loadAddresses()
      closeForm()
    } catch (error) {
      toast.error(error.message || 'No se pudo guardar la direccion')
    } finally {
      setSavingAddress(false)
    }
  }

  const deleteAddress = async address => {
    try {
      await smartLogixFacade.deleteAddress(address.id)
      await loadAddresses()
      toast.success('Direccion eliminada')
    } catch (error) {
      toast.error(error.message || 'No se pudo eliminar la direccion')
    }
  }

  const setDefault = async address => {
    try {
      const updated = await smartLogixFacade.setDefaultAddress(address.id)
      setAddresses(current => current
        .map(item => ({ ...item, defaultAddress: item.id === updated.id }))
        .sort((a, b) => Number(b.defaultAddress) - Number(a.defaultAddress))
      )
      toast.success('Direccion principal actualizada')
    } catch (error) {
      toast.error(error.message || 'No se pudo actualizar la direccion principal')
    }
  }

  return (
    <div className="page">
      <div className="page-header"><h1>Mi perfil</h1></div>
      <div className="profile-grid">
        <section className="profile-section">
          <div className="profile-section-head">
            <h2>Datos personales</h2>
            {!phoneEditing && (
              <button className="btn btn-outline btn-sm" type="button" onClick={openPhoneEdit}>
                <Pencil size={12} /> Editar telefono
              </button>
            )}
          </div>
          <div className="space-y-2">
            <Row label="Nombre" value={`${user.nombre} ${user.apellido}`} />
            <Row label="Correo" value={user.email} />
            <Row label="Telefono" value={user.phone || '-'} />
            {user.role === 'ADMIN' && <Row label="Rol" value={user.role} />}
          </div>
          {phoneEditing && (
            <form className="profile-phone-form" onSubmit={savePhone} noValidate>
              <div className="field">
                <label className="label">Telefono</label>
                <input
                  className="input"
                  type="tel"
                  placeholder="+56 9 1234 5678"
                  maxLength={FIELD_LIMITS.phone}
                  value={phoneForm}
                  onChange={event => {
                    setPhoneForm(event.target.value)
                    setPhoneError('')
                  }}
                />
                {phoneError && <p className="error-msg">{phoneError}</p>}
              </div>
              <div className="flex justify-end gap-2">
                <button className="btn btn-outline" type="button" onClick={cancelPhoneEdit}>Cancelar</button>
                <button className="btn btn-accent" type="submit" disabled={savingPhone}>
                  {savingPhone ? 'Guardando...' : 'Guardar telefono'}
                </button>
              </div>
            </form>
          )}
        </section>

        <section className="profile-section">
          <div className="profile-section-head">
            <h2>Mis direcciones</h2>
            <button className="btn btn-outline btn-sm" type="button" onClick={openCreate}><Plus size={12} /> Agregar</button>
          </div>

          {addressLoading && <p className="text-sm text-muted">Cargando direcciones...</p>}

          {!addressLoading && addresses.length === 0 && (
            <div className="empty-state" style={{ padding: '1.5rem 0' }}>
              <div className="empty-icon"><MapPin size={24} /></div>
              <h3>Aun no tienes direcciones</h3>
              <p>Agrega una direccion para usarla en tus compras.</p>
            </div>
          )}

          <div className="address-list">
            {addresses.map(address => (
              <div key={address.id} className="address-card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong>{address.alias || 'Direccion'}</strong>
                      {address.defaultAddress && <span className="badge badge-accent-soft"><Star size={11} /> Principal</span>}
                    </div>
                    <p className="text-sm text-muted mt-1">{formatAddress(address)}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {!address.defaultAddress && (
                      <button className="btn btn-ghost btn-icon-sm" type="button" title="Marcar principal" onClick={() => setDefault(address)}>
                        <Star size={14} />
                      </button>
                    )}
                    <button className="btn btn-ghost btn-icon-sm" type="button" title="Editar" onClick={() => openEdit(address)}>
                      <Pencil size={14} />
                    </button>
                    <button className="btn btn-ghost btn-icon-sm" type="button" title="Eliminar" onClick={() => deleteAddress(address)}>
                      <Trash2 size={14} style={{ color: 'var(--destructive)' }} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {formOpen && (
            <form className="address-form-card" onSubmit={saveAddress} noValidate>
              <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="font-bold">{editingId ? 'Editar direccion' : 'Nueva direccion'}</h3>
                <button className="btn btn-ghost btn-icon-sm" type="button" onClick={closeForm}><X size={14} /></button>
              </div>
              <AddressForm value={addressForm} errors={addressErrors} onChange={setAddressForm} />
              <div className="flex justify-end gap-2 mt-4">
                <button className="btn btn-outline" type="button" onClick={closeForm}>Cancelar</button>
                <button className="btn btn-accent" type="submit" disabled={savingAddress}>
                  {savingAddress ? 'Guardando...' : 'Guardar direccion'}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Pedidos recientes</h2>
          <Link to="/mis-pedidos" style={{ fontSize: '0.875rem', color: 'var(--accent)' }}>Ver todos</Link>
        </div>
        <div className="recent-orders-list">
          {orders.map(o => (
            <Link key={o.id} to={`/mis-pedidos/${o.id}`} className="recent-order-row">
              <div>
                <p className="font-semibold">{o.number}</p>
                <p className="text-xs text-muted">{o.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <OrderStatusBadge status={o.status} />
                <strong>{formatCLP(o.total)}</strong>
              </div>
            </Link>
          ))}
          {orders.length === 0 && <p className="text-sm text-muted p-4">Aun no tienes pedidos recientes.</p>}
        </div>
      </section>
    </div>
  )
}
