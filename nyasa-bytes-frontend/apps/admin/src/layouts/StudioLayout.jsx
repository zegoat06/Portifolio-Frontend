import { useCallback, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '@shared/app/useApp.js'
import { StudioSidebarContent } from '../components/studio/StudioSidebar.jsx'
import { StudioTopbar } from '../components/studio/StudioTopbar.jsx'
import { Logo } from '@shared/components/common/Logo.jsx'
import { CloseIcon, MenuIcon } from '@shared/components/common/Icons.jsx'
import { canAccessRole } from '@shared/lib/permissions.js'
import { useFocusTrap } from '@shared/hooks/useFocusTrap.js'

function getSectionLabel(pathname) {
  if (pathname === '/admin') return 'Overview'
  if (pathname.startsWith('/admin/services')) return 'Services'
  if (pathname.startsWith('/admin/training')) return 'Training'
  if (pathname.startsWith('/admin/registrations')) return 'Registrations'
  if (pathname.startsWith('/admin/community')) return 'Community'
  if (pathname.startsWith('/admin/projects')) return 'Projects'
  if (pathname.startsWith('/admin/content')) return 'Website content'
  if (pathname.startsWith('/admin/enquiries')) return 'Enquiries'
  if (pathname.startsWith('/admin/media')) return 'Media library'
  if (pathname.startsWith('/admin/settings')) return 'Roles & access'
  return 'Overview'
}

export function StudioLayout() {
  const { user } = useApp()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const drawerRef = useFocusTrap(drawerOpen, closeDrawer)

  if (!user) {
    return <Navigate to="/admin/sign-in" state={{ from: location.pathname }} replace />
  }

  const requiredPermission = getSectionLabel(location.pathname).toLowerCase()
  const permissionMap = {
    overview: 'overview',
    services: 'services',
    training: 'training',
    registrations: 'registrations',
    community: 'community',
    projects: 'projects',
    'website content': 'content',
    enquiries: 'enquiries',
    'media library': 'media',
    'roles & access': 'settings',
  }
  if (!canAccessRole(user.role, permissionMap[requiredPermission])) {
    return <Navigate to="/admin" replace />
  }

  const sectionLabel = getSectionLabel(location.pathname)

  return (
    <div className="studio-shell">
      <a href="#studio-main" className="skip-link">
        Skip to workspace content
      </a>

      <aside className="studio-sidebar" aria-label="Admin sidebar">
        <StudioSidebarContent />
      </aside>

      <div className="studio-mobile-bar">
        <Logo dark size={28} />
        <button
          type="button"
          className="nb-btn nb-btn--navy nb-btn--sm"
          style={{ borderColor: 'rgba(255,255,255,0.28)' }}
          onClick={() => setDrawerOpen(true)}
          aria-label="Open workspace menu"
        >
          Menu <MenuIcon size={16} />
        </button>
      </div>

      {drawerOpen && (
        <>
          <div
            className="studio-mobile-drawer-backdrop"
            onClick={() => setDrawerOpen(false)}
          />
          <aside ref={drawerRef} className="studio-mobile-drawer" role="dialog" aria-modal="true" aria-label="Workspace menu">
            <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 16px 0' }}>
              <button
                type="button"
                className="nb-btn nb-btn--navy nb-btn--sm"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close workspace menu"
              >
                <CloseIcon size={16} />
              </button>
            </div>
            <StudioSidebarContent onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </>
      )}

      <div className="studio-main-wrap">
        <StudioTopbar sectionLabel={sectionLabel} />
        <main id="studio-main" className="studio-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
