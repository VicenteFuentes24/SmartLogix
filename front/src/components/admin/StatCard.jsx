export function StatCard({ label, value, hint, accent }) {
  const ringClass = { primary: 'ring-primary', accent: 'ring-accent', success: 'ring-success', warning: 'ring-warning' }[accent] || 'ring-primary'
  return (
    <div className={`stat-card ${ringClass}`}>
      <p className="stat-card-label">{label}</p>
      <p className="stat-card-value">{value}</p>
      {hint && <p className="stat-card-hint">{hint}</p>}
    </div>
  )
}
