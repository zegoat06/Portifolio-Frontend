import { Link, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { ArrowRightIcon, ArrowUpRightIcon } from '../../../components/common/Icons.jsx'

export function ServiceDetailPage() {
  const { slug } = useParams()
  const { db } = useApp()
  const service = db.services.find((s) => s.slug === slug) || db.services[0]
  const relatedProject =
    db.projects.find((p) => p.slug === service?.relatedProjectSlug) || db.projects[0]

  if (!service) {
    return (
      <section className="pub-section">
        <div className="nb-container">
          <h1>Service not found</h1>
          <Link to="/solutions" className="nb-link" style={{ marginTop: 12 }}>
            Back to solutions
          </Link>
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="pub-banner">
        <div className="nb-container">
          <span className="nb-eyebrow">
            <Link to="/solutions">Solutions</Link> / {service.title}
          </span>
          <h1 className="pub-banner__title">{service.title}</h1>
          <p className="pub-banner__subtitle">{service.subtitle || service.shortDescription}</p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <div className="pub-detail-grid">
            <div className="nb-card">
              <div className="pub-detail-section">
                <h2>When this service helps</h2>
                <p>{service.whenItHelps || service.problemsSolved || service.shortDescription}</p>
              </div>

              <div className="pub-detail-section">
                <h2>What you can expect</h2>
                <p>{service.detailedExplanation}</p>
                {service.deliverables?.length > 0 && (
                  <ul className="pub-bullet-list">
                    {service.deliverables.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pub-detail-section">
                <h2>Who it&apos;s for</h2>
                <p>{service.targetAudience}</p>
              </div>
            </div>

            <aside className="nb-card nb-card--mint pub-aside-card nb-stack-4" style={{ alignItems: 'flex-start' }}>
              <h2 style={{ fontSize: 22 }}>Start a {service.category?.toLowerCase()} project</h2>
              <p style={{ color: 'var(--nb-text-muted)', fontSize: 14 }}>
                Share your goals, timeframe and any existing website or tool.
              </p>
              <Link
                to={`/contact/project-enquiry?service=${encodeURIComponent(service.title)}`}
                className="nb-btn nb-btn--primary"
              >
                <span>{service.ctaLabel || 'Request a quote'}</span>
                <ArrowUpRightIcon />
              </Link>
            </aside>
          </div>

          {relatedProject && (
            <div className="nb-card" style={{ marginTop: 28, background: 'var(--nb-paper)' }}>
              <div className="nb-stack-3" style={{ alignItems: 'flex-start' }}>
                <h2 style={{ fontSize: 22 }}>Related example: {relatedProject.name}</h2>
                <p style={{ color: 'var(--nb-text-muted)' }}>{relatedProject.subtitle}</p>
                <Link to={`/projects/${relatedProject.slug}`} className="nb-btn nb-btn--secondary">
                  <span>View example case study</span>
                  <ArrowRightIcon />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
