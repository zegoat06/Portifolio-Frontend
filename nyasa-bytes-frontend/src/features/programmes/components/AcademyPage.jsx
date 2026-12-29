import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function AcademyPage() {
  const { db } = useApp()
  const featured = db.programmes
    .filter((c) => c.visibility === 'Published')
    .slice(0, 3)

  return (
    <>
      <section className="pub-banner">
        <div className="nb-container">
          <span className="nb-eyebrow">Academy</span>
          <h1 className="pub-banner__title">Practical technology training</h1>
          <p className="pub-banner__subtitle">
            Learn through guided projects, short courses, workshops and mentorship.
          </p>
          <div className="pub-banner__cta">
            <Link to="/academy/catalogue" className="nb-btn nb-btn--primary">
              <span>Browse the course catalogue</span>
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <h2 className="pub-section__title">Ways to learn</h2>
          <div className="pub-three-col">
            <article className="pub-editorial-item">
              <h3 style={{ fontSize: 22 }}>Get started</h3>
              <p>Learn the essentials in a beginner-friendly course.</p>
            </article>
            <article className="pub-editorial-item">
              <h3 style={{ fontSize: 22 }}>Build your portfolio</h3>
              <p>Practice on guided projects and workshops.</p>
            </article>
            <article className="pub-editorial-item">
              <h3 style={{ fontSize: 22 }}>Learn with support</h3>
              <p>Ask questions, get feedback and meet other learners.</p>
            </article>
          </div>

          <h2 className="pub-section__title" style={{ marginTop: 64, marginBottom: 20 }}>
            Featured programmes
          </h2>

          <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--nb-divider)' }}>
            {featured.map((course, idx) => (
              <article
                key={course.id}
                className={`pub-catalogue-row${idx === 0 ? ' pub-catalogue-row--highlight' : ''}`}
              >
                <div>
                  <h3>{course.title}</h3>
                  <p>{course.shortDescription}</p>
                </div>
                <div className="pub-course-meta">
                  {course.duration} · {course.format}
                  {course.level ? ` · ${course.level}` : ''}
                </div>
                <div className="pub-catalogue-row__action">
                  <StatusBadge label={course.intakeStatus} />
                  <Link to={`/academy/catalogue/${course.slug}`} className="nb-link">
                    <span>View programme</span>
                    <ArrowRightIcon />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div style={{ marginTop: 28 }}>
            <Link to="/academy/catalogue" className="nb-btn nb-btn--navy">
              <span>See all programmes</span>
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
