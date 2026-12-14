import { Link } from 'react-router-dom'

export default function RecoverPassword() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Recuperar contraseña</h1>
        <p className="sub">Ingresa tu correo y te enviaremos un enlace.</p>
        <form className="space-y-4" style={{ marginTop: '1.5rem' }} onSubmit={e => e.preventDefault()}>
          <div className="field">
            <label className="label">Correo electrónico</label>
            <input className="input" type="email" placeholder="tu@correo.cl" />
          </div>
          <button type="submit" className="btn btn-accent" style={{ width: '100%', justifyContent: 'center' }}>
            Enviar enlace
          </button>
        </form>
        <p className="text-sm text-center mt-4">
          <Link to="/login" style={{ color: 'var(--accent)' }}>← Volver al inicio de sesión</Link>
        </p>
      </div>
    </div>
  )
}
