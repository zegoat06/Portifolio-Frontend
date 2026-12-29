import { Link, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function EventDetailPage() {
  const { slug } = useParams()
  const { db } = useApp()
  const event = db.events.find((e) => e.slug === slug) || db.events[0]

  if (!event) {
    return (
      <section className="pub-section">
        <div className="nb-container">
          <h1>Event not found</h1>
          <Link to="/community" className="nb-link">Back to community</Link>
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="pub-banner">
        <div className="nb-container">
          <span className="nb-eyebrow">
            <Link to="/community">Community</Link> / Event detail
          </span>
          <h1 className="pub-banner__title">{event.title}</h1>
          <p className="pub-banner__subtitle">{event.detailSubtitle || event.shortDescription}</p>
          <div style={{ marginTop: 16 }}>
            <StatusBadge label={event.badgeLabel || event.status} variant="mint" />
          </div>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container pub-detail-grid">
          <div className="nb-card">
            <div className="pub-detail-section">
              <h2>What we&apos;ll do</h2>
              <p>{event.whatWeDo || event.shortDescription}</p>
            </div>
            <div className="pub-detail-section">
              <h2>Who should join</h2>
              <p>{event.whoShouldJoin || 'Anyone interested in learning and collaborating.'}</p>
            </div>
            <div className="pub-detail-section">
              <h2>What to bring</h2>
              <p>{event.whatToBring || 'Curiosity and a laptop if you have one.'}</p>
            </div>
          </div>

          <aside className="nb-card nb-card--mint pub-aside-card">
            <h2 style={{ fontSize: 24 }}>Event details</h2>
            <p style={{ fontSize: 13, color: 'var(--nb-text-muted)', marginTop: 6 }}>
              Schedule to be confirmed.
            </p>
            <ul className="pub-bullet-list" style={{ marginTop: 16, marginBottom: 24, color: 'var(--nb-navy)' }}>
              <li>{event.dateLabel}</li>
              <li>{event.timeLabel}</li>
              <li>{event.locationDetail || event.location}</li>
              <li>{event.priceLabel}</li>
            </ul>
            <Link
              to={`/contact?topic=Workshop&subject=${encodeURIComponent(event.title)}`}
              className="nb-btn nb-btn--primary"
            >
              <span>Ask about this workshop</span>
              <ArrowRightIcon />
            </Link>
          </aside>
        </div>
      </section>
    </>
  )
}
