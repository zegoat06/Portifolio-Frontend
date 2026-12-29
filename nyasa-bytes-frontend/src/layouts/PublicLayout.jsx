import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { PublicHeader } from '../components/public/PublicHeader.jsx'
import { PublicFooter } from '../components/public/PublicFooter.jsx'

export function PublicLayout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  return (
    <div className="pub-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <PublicHeader />
      <main id="main-content" className="pub-main">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  )
}
