import { Link, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { ArrowUpRightIcon } from '../../../components/common/Icons.jsx'

export function CaseStudyPage() {
  const { slug } = useParams()
  const { db } = useApp()
  const project = db.projects.find((p) => p.slug === slug) || db.projects[0]

  if (!project) {
    return (
      <section className="pub-section">
        <div className="nb-container">
          <h1>Case study not found</h1>
          <Link to="/solutions" className="nb-link">Back to solutions</Link>
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="pub-banner">
        <div className="nb-container">
          <span className="nb-eyebrow">
            <Link to="/solutions">Solutions</Link> / Case study
          </span>
          <h1 className="pub-banner__title">{project.name}</h1>
          <p className="pub-banner__subtitle">{project.subtitle}</p>
          <div style={{ marginTop: 16 }}>
            <StatusBadge label={project.disclosure || 'Illustrative case study'} variant="warning" />
          </div>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <div className="pub-detail-grid">
            <div className="nb-card">
              <div className="pub-detail-section">
                <h2>The problem</h2>
                <p>{project.problem}</p>
              </div>
              <div className="pub-detail-section">
                <h2>The proposed solution</h2>
                <p>{project.solution}</p>
              </div>
              <div className="pub-detail-section">
                <h2>How it could work</h2>
                <p>{project.howItWorks}</p>
              </div>
            </div>

            <aside className="nb-card nb-card--mint pub-aside-card nb-stack-4" style={{ alignItems: 'flex-start' }}>
              <h2 style={{ fontSize: 22 }}>Example stack</h2>
              <p style={{ color: 'var(--nb-navy)', fontWeight: 500 }}>{project.technologies}</p>
              <Link
                to={`/contact/project-enquiry?service=${encodeURIComponent('Custom software')}`}
                className="nb-btn nb-btn--primary"
              >
                <span>Discuss a similar project</span>
                <ArrowUpRightIcon />
              </Link>
            </aside>
          </div>

          <div
            className="pub-stockroom-card"
            style={{ marginTop: 28 }}
          >
            <span className="nb-eyebrow nb-eyebrow--light" style={{ marginBottom: 8 }}>
              {project.name} / Snapshot
            </span>
            <div className="nb-stack-2">
              {(project.snapshotRows || []).map((row) => (
                <div key={row.item} className="pub-stockroom-row" style={{ fontSize: 15 }}>
                  <span style={{ fontWeight: 600 }}>{row.item}</span>
                  <span style={{ color: 'var(--nb-mint)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                    {row.qty}
                  </span>
                  <span style={{ color: '#dbe6ea', fontWeight: 600 }}>{row.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
