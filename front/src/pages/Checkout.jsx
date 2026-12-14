import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Check, CreditCard, MapPin, ShoppingBag, User as UserIcon } from 'lucide-react'
import { toast } from 'sonner'
import { AddressForm } from '@/components/address/AddressForm'
import { useCart } from '@/store/cartStore'
import { useAuth } from '@/store/authStore'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { formatCLP } from '@/utils/format'
import { emptyAddress, formatAddress } from '@/utils/addressFormat'
import { onlyErrors, validateAddress, validators } from '@/utils/validators'

const steps = [
  { id: 1, label: 'Datos', icon: UserIcon },
  { id: 2, label: 'Envío', icon: MapPin },
  { id: 3, label: 'Pago', icon: CreditCard },
  { id: 4, label: 'Confirmar', icon: ShoppingBag },
]

const invalidStyle = {
  borderColor: 'var(--destructive)',
  boxShadow: '0 0 0 3px oklch(0.6 0.24 27 / 15%)',
}

function ErrorText({ message }) {
  return message ? <p className="error-msg">{message}</p> : null
}

export default function Checkout() {
  const navigate = useNavigate()
  const user = useAuth(s => s.user)
  const { items, total, clear } = useCart()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState(null)
  const [addresses, setAddresses] = useState([])
  const [addressesLoading, setAddressesLoading] = useState(true)
  const [addressMode, setAddressMode] = useState('new')
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [addressForm, setAddressForm] = useState(emptyAddress(true))
  const [addressErrors, setAddressErrors] = useState({})
  const [data, setData] = useState({
    nombre: user?.nombre ?? '',
    apellido: user?.apellido ?? '',
    email: user?.email ?? '',
    telefono: user?.phone ?? '',
    pago: 'webpay',
  })
  const [customerErrors, setCustomerErrors] = useState({})

  useEffect(() => {
    let alive = true
    smartLogixFacade.listMyAddresses()
      .then(list => {
        if (!alive) return
        setAddresses(list)
        const defaultAddress = list.find(address => address.defaultAddress) ?? list[0]
        if (defaultAddress) {
          setAddressMode('saved')
          setSelectedAddressId(defaultAddress.id)
        } else {
          setAddressMode('new')
        }
      })
      .catch(() => toast.error('No se pudieron cargar tus direcciones'))
      .finally(() => alive && setAddressesLoading(false))
    return () => { alive = false }
  }, [])

  const selectedAddress = useMemo(
    () => addresses.find(address => address.id === selectedAddressId) ?? null,
    [addresses, selectedAddressId]
  )

  const t = total()
  const shipping = t > 25000 ? 0 : 3990

  if (items.length === 0) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: '5rem' }}>
        <p style={{ color: 'var(--muted-fg)' }}>Tu carrito esta vacio.</p>
        <button className="btn btn-accent mt-4" style={{ marginTop: '1rem' }} onClick={() => navigate('/productos')}>
          Ver productos
        </button>
      </div>
    )
  }

  const up = key => e => {
    setFormError(null)
    setData(d => ({ ...d, [key]: e.target.value }))
    setCustomerErrors(current => ({ ...current, [key]: '' }))
  }

  const validateCustomer = () => {
    const next = onlyErrors({
      nombre: validators.name(data.nombre, 'nombre'),
      apellido: validators.name(data.apellido, 'apellido'),
      email: validators.email(data.email),
      telefono: validators.phone(data.telefono, true),
    })
    setCustomerErrors(next)
    return Object.keys(next).length === 0
  }

  const validateShipping = () => {
    if (addressMode === 'saved') {
      if (!selectedAddress) {
        setFormError('Selecciona una direccion de envio.')
        return false
      }
      setAddressErrors({})
      return true
    }

    const next = onlyErrors(validateAddress(addressForm))
    setAddressErrors(next)
    return Object.keys(next).length === 0
  }

  const validateStep = currentStep => {
    const valid = currentStep === 1 ? validateCustomer() : currentStep === 2 ? validateShipping() : true
    if (!valid) {
      const message = currentStep === 1 ? 'Revisa los datos del cliente.' : 'Revisa la direccion de envio.'
      setFormError(message)
      toast.error(message)
      return false
    }
    setFormError(null)
    return true
  }

  const nextStep = () => {
    if (validateStep(step)) setStep(s => s + 1)
  }

  const resolveAddressForOrder = async () => {
    if (addressMode === 'saved') {
      return { address: selectedAddress, addressId: selectedAddress.id }
    }

    const savedAddress = await smartLogixFacade.createAddress(addressForm)
    setAddresses(current => [savedAddress, ...current.map(item => ({ ...item, defaultAddress: savedAddress.defaultAddress ? false : item.defaultAddress }))])
    setSelectedAddressId(savedAddress.id)
    setAddressMode('saved')
    return { address: savedAddress, addressId: savedAddress.id }
  }

  const confirm = async () => {
    if (!validateStep(1) || !validateStep(2)) return

    setLoading(true)
    try {
      const { address, addressId } = await resolveAddressForOrder()
      const result = await smartLogixFacade.checkoutCart({
        items,
        customer: {
          nombre: data.nombre.trim(),
          apellido: data.apellido.trim(),
          email: data.email.trim(),
          telefono: data.telefono.trim(),
        },
        address: {
          region: address.region,
          comuna: address.comuna,
          calle: address.calle,
          numero: address.numero,
          detalle: address.detalle,
        },
        addressId,
        paymentMethod: data.pago,
        shipping,
      })
      clear()
      toast.success('Pedido creado correctamente')
      navigate(`/pago/exitoso?n=${encodeURIComponent(result.order?.number ?? result.order?.id ?? 'SLX')}`)
    } catch (error) {
      toast.error(error.message || 'No se pudo crear el pedido')
      navigate('/pago/rechazado')
    } finally {
      setLoading(false)
    }
  }

  const confirmationAddress = addressMode === 'saved' ? selectedAddress : addressForm

  return (
    <div className="page">
      <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>Finalizar compra</h1>
      <p style={{ color: 'var(--muted-fg)', marginTop: '0.25rem', marginBottom: '2rem' }}>Completa tus datos para confirmar la compra.</p>

      <div className="stepper">
        {steps.map((s, i) => (
          <div key={s.id} className="stepper-step">
            <div className={`stepper-circle${s.id < step ? ' done' : s.id === step ? ' current' : ''}`}>
              {s.id < step ? <Check size={16} /> : s.id}
            </div>
            <span className={`stepper-label${s.id <= step ? ' active' : ''}`}>{s.label}</span>
            {i < steps.length - 1 && <div className={`stepper-line${s.id < step ? ' done' : ''}`} />}
          </div>
        ))}
      </div>

      {formError && <div className="alert alert-danger">{formError}</div>}

      <div className="checkout-layout">
        <div className="checkout-panel">
          {step === 1 && (
            <>
              <h2>Datos del cliente</h2>
              <div className="form-grid form-grid-2">
                <div className="field">
                  <label className="label">Nombre</label>
                  <input className="input" value={data.nombre} onChange={up('nombre')} style={customerErrors.nombre ? invalidStyle : undefined} />
                  <ErrorText message={customerErrors.nombre} />
                </div>
                <div className="field">
                  <label className="label">Apellido</label>
                  <input className="input" value={data.apellido} onChange={up('apellido')} style={customerErrors.apellido ? invalidStyle : undefined} />
                  <ErrorText message={customerErrors.apellido} />
                </div>
                <div className="field">
                  <label className="label">Correo</label>
                  <input className="input" type="email" value={data.email} onChange={up('email')} style={customerErrors.email ? invalidStyle : undefined} />
                  <ErrorText message={customerErrors.email} />
                </div>
                <div className="field">
                  <label className="label">Telefono</label>
                  <input className="input" value={data.telefono} onChange={up('telefono')} style={customerErrors.telefono ? invalidStyle : undefined} />
                  <ErrorText message={customerErrors.telefono} />
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2>Direccion de envio</h2>
              {addressesLoading && <p className="text-sm text-muted">Cargando direcciones...</p>}

              {!addressesLoading && addresses.length > 0 && (
                <>
                  <div className="address-choice-list">
                    {addresses.map(address => (
                      <button
                        key={address.id}
                        type="button"
                        className={`address-choice${addressMode === 'saved' && selectedAddressId === address.id ? ' selected' : ''}`}
                        onClick={() => {
                          setAddressMode('saved')
                          setSelectedAddressId(address.id)
                          setAddressErrors({})
                        }}
                      >
                        <strong>{address.alias || 'Direccion'}</strong>
                        {address.defaultAddress && <span className="badge badge-accent-soft">Principal</span>}
                        <small>{formatAddress(address)}</small>
                      </button>
                    ))}
                  </div>

                  <button
                    className={`pay-method${addressMode === 'new' ? ' selected' : ''}`}
                    type="button"
                    onClick={() => setAddressMode('new')}
                  >
                    <MapPin size={22} className="pay-method-icon" />
                    <div className="pay-method-info">
                      <strong>Usar una nueva direccion</strong>
                      <small>Se guardara en tu perfil para futuras compras</small>
                    </div>
                    {addressMode === 'new' && <Check size={20} className="pay-method-check" />}
                  </button>
                </>
              )}

              {!addressesLoading && (addressMode === 'new' || addresses.length === 0) && (
                <AddressForm
                  value={addressForm}
                  errors={addressErrors}
                  onChange={setAddressForm}
                  defaultLabel="Guardar como direccion principal"
                />
              )}
            </>
          )}

          {step === 3 && (
            <>
              <h2>Metodo de pago</h2>
              <button className={`pay-method${data.pago === 'webpay' ? ' selected' : ''}`} type="button" onClick={() => setData(d => ({ ...d, pago: 'webpay' }))}>
                <CreditCard size={24} className="pay-method-icon" />
                <div className="pay-method-info"><strong>Webpay</strong><small>Pago seguro para confirmar tu pedido</small></div>
                {data.pago === 'webpay' && <Check size={20} className="pay-method-check" />}
              </button>
              <button className={`pay-method${data.pago === 'transferencia' ? ' selected' : ''}`} type="button" style={{ opacity: 0.7 }} onClick={() => setData(d => ({ ...d, pago: 'transferencia' }))}>
                <Building2 size={24} className="pay-method-icon" />
                <div className="pay-method-info">
                  <strong>Transferencia</strong>
                  <small>Registra el pedido sin redireccion de pago</small>
                </div>
                {data.pago === 'transferencia' && <Check size={20} className="pay-method-check" />}
              </button>
            </>
          )}

          {step === 4 && (
            <>
              <h2>Confirmar pedido</h2>
              <div className="confirm-data">
                <strong>{data.nombre} {data.apellido}</strong>
                <p>{data.email} - {data.telefono}</p>
                <p style={{ marginTop: '0.5rem' }}>{formatAddress(confirmationAddress)}</p>
              </div>
              <div className="confirm-items mt-4">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="confirm-item">
                    <span>{quantity} x {product.name}</span>
                    <strong>{formatCLP(product.price * quantity)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="checkout-actions">
            <button className="btn btn-outline" type="button" disabled={step === 1 || loading} onClick={() => setStep(s => s - 1)}>Atras</button>
            {step < 4
              ? <button className="btn btn-accent" type="button" onClick={nextStep}>Continuar</button>
              : <button className="btn btn-accent" type="button" disabled={loading} onClick={confirm}>{loading ? 'Creando pedido...' : 'Confirmar compra'}</button>
            }
          </div>
        </div>

        <aside className="order-summary">
          <h3>Resumen</h3>
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="summary-row" style={{ fontSize: '0.875rem' }}>
              <span>{quantity} x {product.name}</span><span>{formatCLP(product.price * quantity)}</span>
            </div>
          ))}
          <div className="divider my-4" />
          <div className="summary-row"><span>Subtotal</span><span>{formatCLP(t)}</span></div>
          <div className="summary-row"><span>Envío</span><span>{shipping === 0 ? 'Gratis' : formatCLP(shipping)}</span></div>
          <div className="summary-total mt-4"><span>Total</span><span>{formatCLP(t + shipping)}</span></div>
        </aside>
      </div>
    </div>
  )
}
