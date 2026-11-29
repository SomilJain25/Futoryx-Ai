export default function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className="card stat">
      <div className="stat-label"><Icon size={18} />{label}</div>
      <div className="stat-value">{value}</div>
      {note && <small className="muted">{note}</small>}
    </div>
  )
}
