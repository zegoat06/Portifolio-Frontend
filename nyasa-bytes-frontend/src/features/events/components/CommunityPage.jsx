import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function CommunityPage() {
  const { db } = useApp()
  const primaryEvent =
    db.events.find((e) => e.type === 'Workshop' && e.visibility !== 'Archived') || db.events[0]
  const initiatives = db.events.filter((e) => e.type === 'Initiative' && e.visibility !== 'Archived')

  return (
    <>
      <section className="pub-banner">
        <div className="nb-container">
          <span className="nb-eyebrow">Community</span>
          <h1 className="pub-banner__title">Workshops and community programmes</h1>
          <p className="pub-banner__subtitle">
            Join a workshop, find feedback on a student project, or share an idea for an event.
          </p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <h2 className="pub-section__title" style={{ marginBottom: 24 }}>
            Workshops and initiatives
          </h2>

          <div className="pub-community-grid">
            {primaryEvent && (
              <article
                className="nb-card nb-card--mint nb-stack-4"
                style={{ alignItems: 'flex-start', borderTop: '2px solid var(--nb-teal)' }}
              >
                <span className="nb-eyebrow" style={{ marginBottom: 0 }}>
                  {primaryEvent.shortDate} 2027 / {primaryEvent.location?.toUpperCase()} / SAMPLE DATE
                </span>
                <h3 style={{ fontSize: 28 }}>{primaryEvent.title}</h3>
                <p style={{ color: 'var(--nb-text-muted)' }}>{primaryEvent.shortDescription}</p>
                <Link
                  to={`/community/${primaryEvent.slug}`}
                  className="nb-btn nb-btn--secondary"
                >
                  <span>View event</span>
                  <ArrowRightIcon />
                </Link>
              </article>
            )}

            <div className="nb-stack-6">
              {initiatives.map((init) => (
                <article
                  key={init.id}
                  style={{
                    borderTop: '1px solid var(--nb-divider)',
                    paddingTop: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <span className="nb-eyebrow nb-eyebrow--muted" style={{ marginBottom: 0 }}>
                    Community initiative
                  </span>
                  <h3 style={{ fontSize: 24 }}>{init.title}</h3>
                  <p style={{ color: 'var(--nb-text-muted)' }}>{init.shortDescription}</p>
                  <Link
                    to={`/community/${init.slug}`}
                    className="nb-btn nb-btn--secondary nb-btn--sm"
                  >
                    <span>
                      {init.slug.includes('mentorship') ? 'Ask about mentorship' : 'Get involved'}
                    </span>
                    <ArrowRightIcon />
                  </Link>
                </article>
              ))}
            </div>
          </div>

          <div className="pub-callout-band pub-callout-band--warm">
            <h3>Bring an idea to the community</h3>
            <p>
              Have an idea for a workshop, student initiative or collaboration? Tell us what you
              have in mind.
            </p>
            <Link to="/contact?topic=Workshop" className="nb-btn nb-btn--primary">
              <span>Discuss a community initiative</span>
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
