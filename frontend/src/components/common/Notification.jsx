import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Notification({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(onClose, 3500)
    return () => clearTimeout(timer)
  }, [toast, onClose])

  return (
    <div className="toast-region" aria-live="polite">
      {toast && (
        <div className="toast">
          <span>{toast.message}</span>
          <button className="icon-btn" onClick={onClose} aria-label="Dismiss"><X size={16} /></button>
        </div>
      )}
    </div>
  )
}
