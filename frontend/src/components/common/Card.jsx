export default function Card({ title, badge, className = '', children }) {
  return (
    <section className={`card ${className}`}>
      {(title || badge) && (
        <div className="card-head">
          <h2>{title}</h2>
          {badge && <span className="tag">{badge}</span>}
        </div>
      )}
      {children}
    </section>
  )
}
