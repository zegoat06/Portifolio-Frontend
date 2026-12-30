import { useState, useEffect, useCallback } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Logo } from '@shared/components/common/Logo.jsx'
import { ArrowRightIcon, CloseIcon, MenuIcon } from '@shared/components/common/Icons.jsx'
import { useFocusTrap } from '@shared/hooks/useFocusTrap.js'

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/solutions', label: 'Solutions' },
  { to: '/academy', label: 'Academy' },
  { to: '/community', label: 'Community' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const [menuPath, setMenuPath] = useState(location.pathname)

  const isMenuOpen = menuOpen && menuPath === location.pathname

  function openMenu() {
    setMenuPath(location.pathname)
    setMenuOpen(true)
  }

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
  }, [])

  const menuRef = useFocusTrap(isMenuOpen, closeMenu)

  useEffect(() => {
    if (!isMenuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [isMenuOpen])

  return (
    <>
      <header className="pub-header">
        <div className="nb-container pub-header__inner">
          <Link to="/" aria-label="Nyasa Bytes home">
            <Logo />
          </Link>

          <nav className="pub-nav" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `pub-nav__link${isActive ? ' pub-nav__link--active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="pub-header__actions">
            <Link to="/contact/project-enquiry" className="nb-btn nb-btn--primary">
              Get a quote
            </Link>
          </div>

          <button
            type="button"
            className="nb-btn nb-btn--secondary nb-btn--sm pub-menu-toggle"
            onClick={openMenu}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            Menu <MenuIcon size={16} />
          </button>
        </div>
      </header>

      {isMenuOpen && (
        <div ref={menuRef} id="mobile-menu" className="pub-mobile-menu" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="pub-mobile-menu__header">
            <Link to="/" onClick={closeMenu}>
              <Logo />
            </Link>
            <button
              type="button"
              className="nb-btn nb-btn--secondary nb-btn--sm"
              onClick={closeMenu}
            >
              Close <CloseIcon size={14} />
            </button>
          </div>

          <div className="pub-mobile-menu__body">
            <span className="nb-eyebrow">Explore Nyasa Bytes</span>
            {[
              { to: '/', label: 'Home', end: true },
              { to: '/solutions', label: 'Solutions' },
              { to: '/academy', label: 'Academy', end: true },
              { to: '/academy/catalogue', label: 'Course catalogue' },
              { to: '/community', label: 'Community' },
              { to: '/about', label: 'About' },
              { to: '/contact', label: 'Contact' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `pub-mobile-menu__link${isActive ? ' pub-mobile-menu__link--active' : ''}`
                }
              >
                <span>{item.label}</span>
                <ArrowRightIcon size={18} />
              </NavLink>
            ))}

            <div style={{ marginTop: 12 }}>
              <Link to="/contact/project-enquiry" className="nb-btn nb-btn--primary">
                Get a quote
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
