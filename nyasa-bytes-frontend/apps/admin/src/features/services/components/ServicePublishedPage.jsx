import { Link, useParams } from 'react-router-dom'
import { useApp } from '@shared/app/useApp.js'
import { ArrowUpRightIcon, CheckIcon } from '@shared/components/common/Icons.jsx'
import { getPublicSiteUrl } from '@shared/lib/urls.js'

export function ServicePublishedPage() {
  const { id } = useParams()
  const { db } = useApp()
  const service = db.services.find((s) => s.id === id) || db.services[0]

  return (
    <div className="nb-stack-6">
      <div className="studio-page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Service published</h1>
          <p>{service?.title || 'Service'} is visible in the Solutions directory.</p>
        </div>
      </div>

      <section className="pub-callout-band pub-callout-band--mint" style={{ marginTop: 0 }}>
        <span className="nb-eyebrow" style={{ marginBottom: 0 }}>
          Published
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--nb-teal-dark)' }}>
          <CheckIcon /> <span>{service?.title || 'Service'} published.</span>
        </div>
        <div className="nb-row" style={{ marginTop: 8 }}>
          <a href={getPublicSiteUrl(`/solutions/${service?.slug || ''}`)} className="nb-btn nb-btn--secondary">
            <span>View public page</span>
            <ArrowUpRightIcon />
          </a>
          <Link to="/admin/services" className="nb-link">
            Back to services
          </Link>
        </div>
      </section>
    </div>
  )
}
