import { useApp } from '../../app/useApp.js'
import { CloseIcon } from './Icons.jsx'

export function ToastStack() {
  const { toasts, dismissToast } = useApp()
  if (!toasts.length) return null

  return (
    <div className="nb-toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`nb-toast${toast.tone === 'error' ? ' nb-toast--error' : ''}`}
          role="status"
        >
          <div>
            <div className="nb-toast__title">{toast.title}</div>
            {toast.description && <div className="nb-toast__desc">{toast.description}</div>}
          </div>
          <button
            type="button"
            className="nb-toast__close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
