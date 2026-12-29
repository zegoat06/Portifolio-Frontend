import { useEffect, useRef } from 'react'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** Traps Tab focus inside a dialog/drawer while open, handles Escape, and restores focus on close. */
export function useFocusTrap(active, onClose) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!active) return
    const previous = document.activeElement
    const container = containerRef.current

    const first = container?.querySelector(FOCUSABLE_SELECTOR)
    first?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose?.()
        return
      }
      if (event.key !== 'Tab' || !container) return
      const items = [...container.querySelectorAll(FOCUSABLE_SELECTOR)]
      if (!items.length) return
      const firstItem = items[0]
      const lastItem = items[items.length - 1]
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault()
        lastItem.focus()
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault()
        firstItem.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previous?.focus?.()
    }
  }, [active, onClose])

  return containerRef
}
