import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { padCount } from '../../../lib/formatters.js'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function DashboardOverviewPage() {
  const { db } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)

  const publishedServices = db.services.filter((s) => s.visibility === 'Published').length
  const availableCourses = db.programmes.filter((c) => c.visibility !== 'Archived').length
  const openRegistrations = db.programmes.filter((c) => c.intakeStatus === 'Open for Registration').length
  const newEnquiries = db.enquiries.filter((e) => e.status === 'New').length
  const upcomingIntakes = db.programmes.filter((c) => c.intakeStatus === 'Coming Soon').length
  const upcomingEvents = db.events.filter((e) => e.status === 'Upcoming').length

  const attentionKpis = [
    { label: 'New project enquiry', value: padCount(newEnquiries), cta: 'Open inbox', to: '/admin/enquiries' },
    { label: 'Open registrations', value: padCount(openRegistrations), cta: 'View registrations', to: '/admin/registrations' },
  ]

  const contentKpis = [
    { label: 'Published services', value: padCount(publishedServices), cta: 'Manage services', to: '/admin/services' },
    { label: 'Available courses', value: padCount(availableCourses), cta: 'View programmes', to: '/admin/training' },
    { label: 'Upcoming intakes', value: padCount(upcomingIntakes), cta: 'Check schedule', to: '/admin/training' },
    { label: 'Upcoming event', value: padCount(upcomingEvents), cta: 'See calendar', to: '/admin/community' },
  ]

  const comingUp = [
    ...db.events
      .filter((e) => e.status === 'Upcoming')
      .map((e) => ({ id: e.id, date: e.shortDate, title: e.title })),
    ...db.programmes
      .filter((c) => c.intakeStatus === 'Open for Registration' || c.intakeStatus === 'Coming Soon')
      .slice(0, 2)
      .map((c) => ({
        id: c.id,
        date: (c.startDate || 'TBD').slice(0, 6).toUpperCase(),
        title: c.title,
      })),
  ].slice(0, 4)

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Your workspace</span>
          <h1>Dashboard overview</h1>
          <p>Monitor public content, upcoming activity and requests in one place.</p>
        </div>

        <div className="studio-account-wrap">
          <button
            type="button"
            className="nb-btn nb-btn--primary"
            onClick={() => setMenuOpen((v) => !v)}
          >
            + New content
          </button>
          {menuOpen && (
            <div className="studio-account-menu" role="menu">
              <Link role="menuitem" to="/admin/services/new" className="studio-account-menu__btn" onClick={() => setMenuOpen(false)}>
                New service
              </Link>
              <Link role="menuitem" to="/admin/training/new" className="studio-account-menu__btn" onClick={() => setMenuOpen(false)}>
                New course
              </Link>
              <Link role="menuitem" to="/admin/community/new" className="studio-account-menu__btn" onClick={() => setMenuOpen(false)}>
                New event
              </Link>
              <Link role="menuitem" to="/admin/projects/new" className="studio-account-menu__btn" onClick={() => setMenuOpen(false)}>
                New project
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="studio-kpi-group-title">Needs attention</div>
      <div className="studio-kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        {attentionKpis.map((item) => (
          <article key={item.label} className="studio-kpi-card studio-kpi-card--attention">
            <div className="studio-kpi-card__label">{item.label}</div>
            <div className="studio-kpi-card__value">{item.value}</div>
            <Link to={item.to} className="nb-link nb-link--plain">
              <span>{item.cta}</span>
              <ArrowRightIcon size={13} />
            </Link>
          </article>
        ))}
      </div>

      <div className="studio-kpi-group-title">Content &amp; schedule</div>
      <div className="studio-kpi-grid">
        {contentKpis.map((item) => (
          <article key={item.label} className="studio-kpi-card">
            <div className="studio-kpi-card__label">{item.label}</div>
            <div className="studio-kpi-card__value">{item.value}</div>
            <Link to={item.to} className="nb-link nb-link--plain">
              <span>{item.cta}</span>
              <ArrowRightIcon size={13} />
            </Link>
          </article>
        ))}
      </div>

      <div className="studio-overview-panels">
        <section className="nb-card">
          <h2 style={{ fontSize: 24, marginBottom: 4 }}>Recently updated</h2>
          <p style={{ fontSize: 13, color: 'var(--nb-text-subtle)', marginBottom: 14 }}>
            Library content activity
          </p>
          <div>
            {(db.recentActivity || []).slice(0, 4).map((act) => (
              <div key={act.id} className="studio-list-row">
                <strong>{act.title}</strong>
                <span>{act.status}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="nb-card">
          <h2 style={{ fontSize: 24, marginBottom: 4 }}>Coming up</h2>
          <p style={{ fontSize: 13, color: 'var(--nb-text-subtle)', marginBottom: 14 }}>
            Upcoming schedule · CAT
          </p>
          <div>
            {comingUp.map((entry) => (
              <div key={entry.id} className="studio-date-row">
                <span className="studio-date-row__date">{entry.date}</span>
                <strong style={{ color: 'var(--nb-navy)' }}>{entry.title}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <p style={{ fontSize: 13, color: 'var(--nb-text-subtle)' }}>
        Counts and activity update as content changes.
      </p>
    </div>
  )
}
