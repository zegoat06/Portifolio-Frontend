import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '@shared/app/useApp.js'
import { ChevronDownIcon } from '@shared/components/common/Icons.jsx'

export function StudioTopbar({ sectionLabel = 'Overview' }) {
  const { user, signOut, resetDemoData, isLiveApi } = useApp()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const triggerRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    function handleOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    function handleKey(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
        return
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const items = [...(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])]
        if (!items.length) return
        const idx = items.indexOf(document.activeElement)
        const nextIdx =
          event.key === 'ArrowDown'
            ? (idx + 1) % items.length
            : (idx - 1 + items.length) % items.length
        items[nextIdx].focus()
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  return (
    <header className="studio-topbar">
      <div className="studio-breadcrumbs" aria-label="Breadcrumb">
        <span>Workspace</span>
        <span>/</span>
        <strong>{sectionLabel}</strong>
      </div>

      <div className="studio-account-wrap" ref={menuRef}>
        <button
          ref={triggerRef}
          type="button"
          className="nb-btn nb-btn--secondary nb-btn--sm"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="menu"
        >
          <span>{user?.role || 'Administrator'}</span>
          <ChevronDownIcon size={14} />
        </button>

        {open && (
          <div className="studio-account-menu" role="menu">
            <div className="studio-account-menu__meta">
              <strong>{user?.name || 'Administrator'}</strong>
              <span>{user?.email || 'admin@nyasabytes.com'}</span>
            </div>
            <button
              type="button"
              role="menuitem"
              className="studio-account-menu__btn"
              onClick={() => {
                setOpen(false)
                navigate('/')
              }}
            >
              View public site
            </button>
            <button
              type="button"
              role="menuitem"
              className="studio-account-menu__btn"
              onClick={() => {
                setOpen(false)
                navigate('/admin/settings')
              }}
            >
              Roles &amp; permissions
            </button>
            {!isLiveApi && (
              <button
                type="button"
                role="menuitem"
                className="studio-account-menu__btn"
                onClick={() => {
                  setOpen(false)
                  resetDemoData()
                }}
              >
                Reset development data
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              className="studio-account-menu__btn studio-account-menu__btn--danger"
              onClick={() => {
                setOpen(false)
                signOut()
                navigate('/admin/sign-in')
              }}
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
