import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '@/store/authStore'
import { FIELD_LIMITS, onlyErrors, validators } from '@/utils/validators'

const invalidStyle = {
  borderColor: 'var(--destructive)',
  boxShadow: '0 0 0 3px oklch(0.6 0.24 27 / 15%)',
}

export default function Login() {
  const login = useAuth(s => s.login)
  const loading = useAuth(s => s.loading)
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [errors, setErrors] = useState({})
  const [err, setErr] = useState('')

  const validate = () => {
    const next = onlyErrors({
      email: validators.email(email),
      pass: validators.required(pass, 'La contrasena'),
    })
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async e => {
    e.preventDefault()
    setErr('')
    if (!validate()) return

    try {
      const u = await login(email.trim(), pass)
      toast.success(`Bienvenido/a ${u.nombre}`)
      navigate(u.role === 'ADMIN' ? '/admin' : '/')
    } catch (error) {
      setErr(error.message || 'No se pudo iniciar sesion.')
      toast.error('No se pudo iniciar sesion. Revisa tus datos e intentalo nuevamente.')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Iniciar sesion</h1>
        <p className="sub">Accede a tu cuenta para continuar.</p>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="field">
            <label className="label">Correo</label>
            <input
              className="input"
              type="email"
              placeholder="tu@correo.cl"
              maxLength={FIELD_LIMITS.email}
              value={email}
              style={errors.email ? invalidStyle : undefined}
              onChange={e => {
                setEmail(e.target.value)
                setErrors(current => ({ ...current, email: '' }))
              }}
              onBlur={() => setErrors(current => ({ ...current, email: validators.email(email) }))}
            />
            {errors.email && <p className="error-msg">{errors.email}</p>}
          </div>
          <div className="field">
            <label className="label">Contrasena</label>
            <input
              className="input"
              type="password"
              maxLength={FIELD_LIMITS.password}
              value={pass}
              style={errors.pass ? invalidStyle : undefined}
              onChange={e => {
                setPass(e.target.value)
                setErrors(current => ({ ...current, pass: '' }))
              }}
              onBlur={() => setErrors(current => ({ ...current, pass: validators.required(pass, 'La contrasena') }))}
            />
            {errors.pass && <p className="error-msg">{errors.pass}</p>}
          </div>
          {err && <p className="error-msg">{err}</p>}
          <button type="submit" className="btn btn-accent" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Conectando...' : 'Iniciar sesion'}
          </button>
        </form>
        <div className="auth-links">
          <Link to="/recuperar-password">Olvidaste tu contrasena?</Link>
          <Link to="/registro">Crear cuenta</Link>
        </div>
      </div>
    </div>
  )
}
