import { useEffect, useState } from 'react'
import { Eye, Power } from 'lucide-react'
import { smartLogixFacade } from '@/facades/SmartLogixFacade'
import { toast } from 'sonner'

const roleStyle = {
  ADMIN: 'badge-accent',
  CLIENTE: 'badge-default',
  OPERADOR: 'badge-warning',
}

export default function Users() {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    smartLogixFacade.listUsers()
      .then(data => alive && setUsers(data))
      .catch(err => alive && setError(err.message || 'No se pudieron cargar los usuarios.'))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const toggle = async user => {
    try {
      const updated = await smartLogixFacade.toggleUserActive(user.id, !user.active)
      setUsers(prev => prev.map(item => item.id === user.id ? updated : item))
      setSelectedUser(prev => prev?.id === user.id ? updated : prev)
      toast.success('Usuario actualizado')
    } catch (err) {
      toast.error(err.message || 'No se pudo actualizar el usuario')
    }
  }

  if (loading) return <div>Cargando usuarios...</div>

  return (
    <div className="space-y-6">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Usuarios</h1>
      {error && <p className="error-msg">{error}</p>}
      <div className="card overflow-hidden">
        <table className="table">
          <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td className="font-semibold">{u.nombre} {u.apellido}</td>
                <td className="text-muted">{u.email}</td>
                <td><span className={`badge ${roleStyle[u.role] ?? 'badge-default'}`}>{u.role}</span></td>
                <td><span className={`badge ${u.active ? 'badge-success' : 'badge-default'}`}>{u.active ? 'Activo' : 'Inactivo'}</span></td>
                <td>
                  <div className="flex gap-1">
                    <button className="btn btn-ghost btn-icon" title="Ver detalle" onClick={() => setSelectedUser(u)}><Eye size={15} /></button>
                    <button className="btn btn-ghost btn-icon" title={u.active ? 'Desactivar usuario' : 'Activar usuario'} onClick={() => toggle(u)}><Power size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedUser && (
        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Detalle de usuario</h2>
            <button className="btn btn-outline btn-sm" onClick={() => setSelectedUser(null)}>Cerrar</button>
          </div>
          <div className="form-grid form-grid-2">
            <div><span className="text-muted">Nombre</span><p className="font-semibold">{selectedUser.nombre} {selectedUser.apellido}</p></div>
            <div><span className="text-muted">Correo</span><p className="font-semibold">{selectedUser.email}</p></div>
            <div><span className="text-muted">Rol</span><p><span className={`badge ${roleStyle[selectedUser.role] ?? 'badge-default'}`}>{selectedUser.role}</span></p></div>
            <div><span className="text-muted">Estado</span><p><span className={`badge ${selectedUser.active ? 'badge-success' : 'badge-default'}`}>{selectedUser.active ? 'Activo' : 'Inactivo'}</span></p></div>
            <div><span className="text-muted">Telefono</span><p className="font-semibold">{selectedUser.phone || '-'}</p></div>
            <div><span className="text-muted">Direccion</span><p className="font-semibold">{selectedUser.address || '-'}</p></div>
          </div>
        </div>
      )}
    </div>
  )
}
