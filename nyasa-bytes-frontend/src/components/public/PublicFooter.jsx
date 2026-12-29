import { Link } from 'react-router-dom'
import { Logo } from '../common/Logo.jsx'
import { useApp } from '../../app/useApp.js'

export function PublicFooter() {
  const { db } = useApp()
  const footerPage = db.pages.find((p) => p.slug === 'footer')
  const tagline = footerPage?.tagline || 'Practical software. Practical skills.'

  return (
    <footer className="pub-footer">
      <div className="nb-container">
        <div className="pub-footer__grid">
          <div className="pub-footer__brand">
            <Link to="/" aria-label="Nyasa Bytes home">
              <Logo dark />
            </Link>
            <p>{tagline}</p>
          </div>

          <div>
            <div className="pub-footer__heading">Explore</div>
            <ul className="pub-footer__links">
              <li><Link to="/solutions">Solutions</Link></li>
              <li><Link to="/academy">Academy</Link></li>
              <li><Link to="/community">Community</Link></li>
              <li><Link to="/about">About</Link></li>
            </ul>
          </div>

          <div>
            <div className="pub-footer__heading">Resources</div>
            <ul className="pub-footer__links">
              <li><Link to="/solutions">Service directory</Link></li>
              <li><Link to="/academy/catalogue">Course catalogue</Link></li>
              <li><Link to="/community">Workshops</Link></li>
              <li><Link to="/admin/sign-in">Staff studio</Link></li>
            </ul>
          </div>

          <div>
            <div className="pub-footer__heading">Connect</div>
            <ul className="pub-footer__links">
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/contact/project-enquiry">Project enquiries</Link></li>
              <li><Link to="/contact">Email and contact details</Link></li>
            </ul>
          </div>
        </div>

        <div className="pub-footer__bottom">
          <span>
            © Nyasa Bytes · <Link to="/privacy">Privacy</Link> · <Link to="/accessibility">Accessibility</Link>
          </span>
        </div>
      </div>
    </footer>
  )
}
