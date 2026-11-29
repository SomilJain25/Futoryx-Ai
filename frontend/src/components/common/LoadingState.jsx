export default function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="empty" role="status">
      <span className="spinner" />
      <p className="muted">{label}</p>
    </div>
  )
}
