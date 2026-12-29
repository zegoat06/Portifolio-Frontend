import { Link, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function CourseDetailPage() {
  const { slug } = useParams()
  const { db } = useApp()
  const course = db.programmes.find((c) => c.slug === slug) || db.programmes[0]

  if (!course) {
    return (
      <section className="pub-section">
        <div className="nb-container">
          <h1>Programme not found</h1>
          <Link to="/academy/catalogue" className="nb-link">
            Back to catalogue
          </Link>
        </div>
      </section>
    )
  }

  const isClosed =
    course.intakeStatus === 'Registration Closed' || course.intakeStatus === 'Completed'

  return (
    <>
      <section className="pub-banner">
        <div className="nb-container">
          <span className="nb-eyebrow">
            <Link to="/academy">Academy</Link> / <Link to="/academy/catalogue">Catalogue</Link> / Course detail
          </span>
          <h1 className="pub-banner__title">{course.title}</h1>
          <p className="pub-banner__subtitle">{course.detailSubtitle || course.shortDescription}</p>
          <div style={{ marginTop: 16 }}>
            <StatusBadge label={course.intakeStatus} />
          </div>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container pub-detail-grid">
          <div className="nb-card">
            <div className="pub-detail-section">
              <h2>What you&apos;ll learn</h2>
              <p>{course.courseDescription}</p>
              {course.learningOutcomes?.length > 0 && (
                <ul className="pub-bullet-list">
                  {course.learningOutcomes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pub-detail-section">
              <h2>Curriculum</h2>
              <p style={{ marginBottom: 12 }}>
                Structured weekly sessions with short lessons, hands-on tasks and feedback.
              </p>
              <div>
                {(course.curriculum || []).map((mod, idx) => (
                  <div key={mod} className="pub-curriculum-row">
                    <span className="pub-curriculum-row__num">
                      {String(idx + 1).padStart(2, '0')} ·
                    </span>
                    <span>{mod}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pub-detail-section">
              <h2>Prerequisites &amp; equipment</h2>
              <p>{course.prerequisites}</p>
            </div>

            <div className="pub-detail-section">
              <h2>Instructor &amp; support</h2>
              <p>{course.instructorNote}</p>
            </div>

            <div className="pub-detail-section">
              <h2>Frequently asked questions</h2>
              <p>{course.faqs}</p>
            </div>
          </div>

          <aside className="nb-card nb-card--mint pub-aside-card">
            <h2 style={{ fontSize: 24 }}>Next intake</h2>
            <p style={{ fontSize: 13, color: 'var(--nb-text-muted)', marginTop: 6 }}>
              Programme details · Dates and fees are subject to change.
            </p>
            <ul className="pub-aside-list">
              <li><strong>Format:</strong> {course.format}</li>
              <li><strong>Duration:</strong> {course.duration}</li>
              <li><strong>Level:</strong> {course.level || 'Beginner'}</li>
              <li><strong>Starts:</strong> {course.startDate || 'To be announced'}</li>
              <li><strong>Apply by:</strong> {course.deadline || 'To be announced'}</li>
              <li><strong>Illustrative fee:</strong> MWK {course.fee || 'TBD'}</li>
              <li style={{ color: 'var(--nb-text-muted)', fontSize: 13 }}>
                {course.paymentInstructions}
              </li>
            </ul>

            <Link
              to={`/academy/catalogue/${course.slug}/register`}
              className={`nb-btn nb-btn--block ${isClosed ? 'nb-btn--secondary' : 'nb-btn--primary'}`}
            >
              <span>
                {isClosed ? 'Check registration status' : 'Register for this course'}
              </span>
              <ArrowRightIcon />
            </Link>
          </aside>
        </div>
      </section>
    </>
  )
}
