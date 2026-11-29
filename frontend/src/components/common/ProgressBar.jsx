export default function ProgressBar({ value, label, showValue = true }) {
  return (
    <div className="progress">
      {label && (
        <div className="progress-label">
          <span>{label}</span>
          {showValue && <span className="muted">{value}%</span>}
        </div>
      )}
      <div className="progress-track" role="progressbar" aria-label={label || 'Progress'} aria-valuenow={value} aria-valuemin="0" aria-valuemax="100">
        <div className="progress-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}
