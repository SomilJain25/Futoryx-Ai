import { Compass } from 'lucide-react'

export default function EmptyState({ icon: Icon = Compass, title, message, children }) {
  return (
    <div className="empty">
      <Icon size={28} />
      <h3>{title}</h3>
      <p className="muted">{message}</p>
      {children}
    </div>
  )
}
