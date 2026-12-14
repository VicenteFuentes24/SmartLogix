import { chileRegions, getComunasByRegion } from '@/data/chileLocations'
import { ADDRESS_LIMITS } from '@/utils/validators'

const invalidStyle = {
  borderColor: 'var(--destructive)',
  boxShadow: '0 0 0 3px oklch(0.6 0.24 27 / 15%)',
}

function ErrorText({ message }) {
  return message ? <p className="error-msg">{message}</p> : null
}

export function AddressForm({
  value,
  errors = {},
  onChange,
  showAlias = true,
  showDefault = true,
  defaultLabel = 'Usar como direccion principal',
}) {
  const comunas = getComunasByRegion(value.region)

  const update = key => event => {
    const inputValue = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    const next = { ...value, [key]: inputValue }
    if (key === 'region') next.comuna = ''
    onChange(next)
  }

  return (
    <div className="form-grid form-grid-2">
      {showAlias && (
        <div className="field">
          <label className="label">Alias</label>
          <input
            className="input"
            placeholder="Casa, trabajo, etc."
            maxLength={ADDRESS_LIMITS.alias}
            value={value.alias}
            onChange={update('alias')}
            style={errors.alias ? invalidStyle : undefined}
          />
          <ErrorText message={errors.alias} />
        </div>
      )}

      <div className="field">
        <label className="label">Region</label>
        <select className="select" value={value.region} onChange={update('region')} style={errors.region ? invalidStyle : undefined}>
          <option value="">Selecciona region</option>
          {chileRegions.map(region => <option key={region.name} value={region.name}>{region.name}</option>)}
        </select>
        <ErrorText message={errors.region} />
      </div>

      <div className="field">
        <label className="label">Comuna</label>
        <select className="select" value={value.comuna} onChange={update('comuna')} disabled={!value.region} style={errors.comuna ? invalidStyle : undefined}>
          <option value="">Selecciona comuna</option>
          {comunas.map(comuna => <option key={comuna} value={comuna}>{comuna}</option>)}
        </select>
        <ErrorText message={errors.comuna} />
      </div>

      <div className="field">
        <label className="label">Calle</label>
        <input className="input" maxLength={ADDRESS_LIMITS.calle} value={value.calle} onChange={update('calle')} style={errors.calle ? invalidStyle : undefined} />
        <ErrorText message={errors.calle} />
      </div>

      <div className="field">
        <label className="label">Numero</label>
        <input className="input" maxLength={ADDRESS_LIMITS.numero} value={value.numero} onChange={update('numero')} style={errors.numero ? invalidStyle : undefined} />
        <ErrorText message={errors.numero} />
      </div>

      <div className="field form-grid-full">
        <label className="label">Detalle (opcional)</label>
        <textarea className="textarea" rows={2} maxLength={ADDRESS_LIMITS.detalle} value={value.detalle} onChange={update('detalle')} style={errors.detalle ? invalidStyle : undefined} />
        <ErrorText message={errors.detalle} />
      </div>

      {showDefault && (
        <label className="filter-check-item form-grid-full" style={{ marginBottom: 0 }}>
          <input className="checkbox" type="checkbox" checked={Boolean(value.defaultAddress)} onChange={update('defaultAddress')} />
          {defaultLabel}
        </label>
      )}
    </div>
  )
}
