import { Link, NavLink } from 'react-router-dom'
import { Logo } from '@shared/components/common/Logo.jsx'
import { ArrowUpRightIcon, StudioNavIcon } from '@shared/components/common/Icons.jsx'
import { useApp } from '@shared/app/useApp.js'
import { canAccessRole } from '@shared/lib/permissions.js'
import { getPublicSiteUrl } from '@shared/lib/urls.js'

const studioNavItems = [
  { to: '/admin', label: 'Overview', icon: 'overview', end: true },
  { to: '/admin/services', label: 'Services', icon: 'services' },
  { to: '/admin/training', label: 'Training programmes', icon: 'training' },
  { to: '/admin/registrations', label: 'Registrations', icon: 'registrations' },
  { to: '/admin/community', label: 'Community', icon: 'community' },
  { to: '/admin/projects', label: 'Projects & portfolio', icon: 'projects' },
  { to: '/admin/content', label: 'Website content', icon: 'content' },
  { to: '/admin/enquiries', label: 'Enquiries', icon: 'enquiries' },
  { to: '/admin/media', label: 'Media library', icon: 'media' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
]

export function StudioSidebarContent({ onNavigate }) {
  const { user } = useApp()
  const permissionByRoute = {
    '/admin': 'overview',
    '/admin/services': 'services',
    '/admin/training': 'training',
    '/admin/registrations': 'registrations',
    '/admin/community': 'community',
    '/admin/projects': 'projects',
    '/admin/content': 'content',
    '/admin/enquiries': 'enquiries',
    '/admin/media': 'media',
    '/admin/settings': 'settings',
  }
  const visibleItems = studioNavItems.filter((item) =>
    canAccessRole(user?.role, permissionByRoute[item.to]),
  )

  return (
    <>
      <div className="studio-sidebar__brand">
        <Link to="/admin" onClick={onNavigate}>
          <Logo dark size={30} />
        </Link>
      </div>

      <div className="studio-sidebar__workspace">
        <div className="nb-eyebrow nb-eyebrow--light" style={{ marginBottom: 4 }}>
          Content Studio
        </div>
        <div className="studio-sidebar__workspace-title">Admin workspace</div>
      </div>

      <nav className="studio-sidebar__nav" aria-label="Studio workspace navigation">
        <div className="studio-sidebar__section-label">Workspace</div>
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `studio-nav-item${isActive ? ' studio-nav-item--active' : ''}`
            }
          >
            <StudioNavIcon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="studio-sidebar__footer">
        <a href={getPublicSiteUrl()} className="studio-sidebar__public-link" onClick={onNavigate}>
          <ArrowUpRightIcon size={13} />
          <span>View public site</span>
        </a>
      </div>
    </>
  )
}
