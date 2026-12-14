import { useState } from 'react'
import { Settings } from 'lucide-react'
import { toast } from 'sonner'

const STORAGE_KEY = 'smartlogix-admin-config'

const defaultConfig = {
  storeName: 'SmartLogix Store',
  contactEmail: 'hola@smartlogix.cl',
  phone: '+56 2 2345 6789',
  shippingCost: '3990',
  freeShippingMin: '25000',
  notifyOrders: true,
  notifyLowStock: true,
  dailySummary: false,
}

function loadConfig() {
  try {
    return { ...defaultConfig, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }
  } catch {
    return defaultConfig
  }
}

export default function Config() {
  const [config, setConfig] = useState(loadConfig)

  const update = key => event => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setConfig(current => ({ ...current, [key]: value }))
  }

  const reset = () => setConfig(loadConfig())

  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
    toast.success('Configuracion guardada en este navegador')
  }

  return (
    <div className="space-y-6" style={{ maxWidth: '42rem' }}>
      <h1 className="flex items-center gap-2" style={{ fontSize: '1.5rem', fontWeight: 700 }}>
        <Settings size={22} /> Configuracion
      </h1>

      <div className="card p-6 space-y-4">
        <h2 className="font-bold text-lg">Informacion de la tienda</h2>
        <div className="field">
          <label className="label">Nombre de la tienda</label>
          <input className="input" value={config.storeName} onChange={update('storeName')} />
        </div>
        <div className="field">
          <label className="label">Correo de contacto</label>
          <input className="input" type="email" value={config.contactEmail} onChange={update('contactEmail')} />
        </div>
        <div className="field">
          <label className="label">Telefono</label>
          <input className="input" value={config.phone} onChange={update('phone')} />
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <h2 className="font-bold text-lg">Envíos</h2>
        <div className="field">
          <label className="label">Costo de envio estandar (CLP)</label>
          <input className="input" type="number" value={config.shippingCost} onChange={update('shippingCost')} />
        </div>
        <div className="field">
          <label className="label">Monto minimo para envio gratis (CLP)</label>
          <input className="input" type="number" value={config.freeShippingMin} onChange={update('freeShippingMin')} />
        </div>
      </div>

      <div className="card p-6 space-y-4">
        <h2 className="font-bold text-lg">Notificaciones</h2>
        <label className="filter-check-item">
          <input type="checkbox" className="checkbox" checked={config.notifyOrders} onChange={update('notifyOrders')} />
          Notificar nuevos pedidos por correo
        </label>
        <label className="filter-check-item">
          <input type="checkbox" className="checkbox" checked={config.notifyLowStock} onChange={update('notifyLowStock')} />
          Alertar cuando el stock baje del minimo
        </label>
        <label className="filter-check-item">
          <input type="checkbox" className="checkbox" checked={config.dailySummary} onChange={update('dailySummary')} />
          Resumen diario de ventas
        </label>
      </div>

      <div className="flex justify-end gap-3">
        <button className="btn btn-outline" onClick={reset}>Cancelar</button>
        <button className="btn btn-accent" onClick={save}>Guardar cambios</button>
      </div>
    </div>
  )
}
