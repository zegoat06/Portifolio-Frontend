import { useApp } from '../../app/useApp.js'
import { Button } from './Button.jsx'
import { useEffect, useRef } from 'react'

export function ConfirmModal() {
  const { modalConfig, closeModal } = useApp()
  const dialogRef = useRef(null)
  useEffect(() => {
    if (!modalConfig) return
    const previous = document.activeElement
    const dialog = dialogRef.current
    const focusable = dialog?.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    focusable?.focus()
    function handleKeyDown(event) {
      if (event.key === 'Escape') closeModal()
      if (event.key !== 'Tab' || !dialog) return
      const items = [...dialog.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      if (!items.length) return
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault()
        items[items.length - 1].focus()
      } else if (!event.shiftKey && document.activeElement === items[items.length - 1]) {
        event.preventDefault()
        items[0].focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previous?.focus?.()
    }
  }, [modalConfig, closeModal])
  if (!modalConfig) return null

  const {
    title,
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'primary',
    onConfirm,
  } = modalConfig

  return (
    <div className="nb-modal-backdrop" role="presentation" onClick={closeModal}>
      <div
        ref={dialogRef}
        className="nb-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nb-confirm-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="nb-confirm-title">{title}</h2>
        <p>{message}</p>
        <div className="nb-modal__actions">
          <Button variant="secondary" onClick={closeModal}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant}
            onClick={() => {
              onConfirm?.()
              closeModal()
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
