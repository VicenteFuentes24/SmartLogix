import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '@/store/authStore'
import { FIELD_LIMITS, onlyErrors, validators } from '@/utils/validators'

const INITIAL = {
  name: '',
  lastname: '',
  email: '',
  password: '',
  confirm: '',
  phone: '',
}

const invalidStyle = {
  borderColor: 'var(--destructive)',
  boxShadow: '0 0 0 3px oklch(0.6 0.24 27 / 15%)',
}

function validateField(key, data) {
  const rules = {
    name: () => validators.name(data.name, 'nombre'),
    lastname: () => validators.name(data.lastname, 'apellido'),
    email: () => validators.email(data.email),
    password: () => validators.password(data.password),
    confirm: () => validators.confirmPassword(data.confirm, data.password),
    phone: () => validators.phone(data.phone, false),
  }
  return rules[key]?.() ?? ''
}

function Field({ label, type = 'text', placeholder, required, value, error, maxLength, onChange, onBlur }) {
  return (
    <div className="field">
      <label className="label">
        {label}{required && <span style={{ color: 'var(--destructive)', marginLeft: 2 }}>*</span>}
      </label>
      <input
        className="input"
        style={error ? invalidStyle : undefined}
        type={type}
        placeholder={placeholder}
        value={value}
        maxLength={maxLength}
        onChange={onChange}
        onBlur={onBlur}
      />
      {error && <p className="error-msg">{error}</p>}
    </div>
  )
}

export default function Register() {
  const register = useAuth(state => state.register)
  const navigate = useNavigate()
  const [data, setData] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const update = key => event => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setData(current => ({ ...current, [key]: value }))
    setErrors(current => ({ ...current, [key]: '' }))
  }

  const touch = key => () => {
    const message = validateField(key, data)
    setErrors(current => ({ ...current, [key]: message }))
  }

  const validate = () => {
    const next = onlyErrors({
      name: validateField('name', data),
      lastname: validateField('lastname', data),
      email: validateField('email', data),
      password: validateField('password', data),
      confirm: validateField('confirm', data),
      phone: validateField('phone', data),
    })
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async event => {
    event.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const user = await register({
        nombre: data.name.trim(),
        apellido: data.lastname.trim(),
        email: data.email.trim(),
        password: data.password,
        phone: data.phone.trim(),
      })
      toast.success('Cuenta creada correctamente')
      navigate(user?.role === 'ADMIN' ? '/admin' : '/')
    } catch (error) {
      toast.error(error.message || 'No se pudo registrar la cuenta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page" style={{ maxWidth: '36rem' }}>
      <div className="auth-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="navbar-logo" style={{ flexShrink: 0 }}>S</div>
          <div>
            <h1 style={{ fontSize: '1.375rem', fontWeight: 700, textAlign: 'left' }}>Crear cuenta</h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--muted-fg)' }}>Crea tu cuenta para comprar y revisar tus pedidos.</p>
          </div>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="form-grid form-grid-2">
            <Field label="Nombre" placeholder="Juan" required maxLength={FIELD_LIMITS.name} value={data.name} error={errors.name} onChange={update('name')} onBlur={touch('name')} />
            <Field label="Apellido" placeholder="Perez" required maxLength={FIELD_LIMITS.lastname} value={data.lastname} error={errors.lastname} onChange={update('lastname')} onBlur={touch('lastname')} />
          </div>

          <Field label="Correo electronico" type="email" placeholder="juan@correo.cl" required maxLength={FIELD_LIMITS.email} value={data.email} error={errors.email} onChange={update('email')} onBlur={touch('email')} />

          <div className="form-grid form-grid-2">
            <Field label="Contrasena" type="password" placeholder="Min. 8 caracteres" required maxLength={FIELD_LIMITS.password} value={data.password} error={errors.password} onChange={update('password')} onBlur={touch('password')} />
            <Field label="Confirmar contrasena" type="password" placeholder="Repite la contrasena" required maxLength={FIELD_LIMITS.password} value={data.confirm} error={errors.confirm} onChange={update('confirm')} onBlur={touch('confirm')} />
          </div>

          <Field label="Telefono" type="tel" placeholder="+56 9 1234 5678" maxLength={FIELD_LIMITS.phone} value={data.phone} error={errors.phone} onChange={update('phone')} onBlur={touch('phone')} />

          <button type="submit" className="btn btn-accent" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </form>

        <p style={{ fontSize: '0.875rem', textAlign: 'center', marginTop: '1rem' }}>
          Ya tienes cuenta? <Link to="/login" style={{ color: 'var(--accent)' }}>Inicia sesion</Link>
        </p>
      </div>
    </div>
  )
}
