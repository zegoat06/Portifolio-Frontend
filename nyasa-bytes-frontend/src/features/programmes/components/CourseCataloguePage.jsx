import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { usePageMeta } from '../../../hooks/usePageMeta.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

const STATUS_PRIORITY = {
  'Open for Registration': 0,
  'Coming Soon': 1,
  'In Progress': 2,
  Completed: 3,
  'Registration Closed': 4,
}

export function CourseCataloguePage() {
  usePageMeta('Course catalogue', 'Compare Nyasa Bytes Academy programmes by topic, format and registration status.')
  const { db } = useApp()
  const [search, setSearch] = useState('')
  const [topic, setTopic] = useState('All')
  const [format, setFormat] = useState('All')
  const [status, setStatus] = useState('All')

  const published = useMemo(
    () => db.programmes.filter((c) => c.visibility === 'Published'),
    [db.programmes],
  )

  const topics = useMemo(() => ['All', ...new Set(published.map((c) => c.topic))], [published])
  const formats = useMemo(() => ['All', ...new Set(published.map((c) => c.format))], [published])
  const statuses = useMemo(
    () => ['All', ...new Set(published.map((c) => c.intakeStatus))],
    [published],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return published
      .filter((c) => {
        if (topic !== 'All' && c.topic !== topic) return false
        if (format !== 'All' && c.format !== format) return false
        if (status !== 'All' && c.intakeStatus !== status) return false
        if (!q) return true
        return (
          c.title.toLowerCase().includes(q) ||
          c.shortDescription.toLowerCase().includes(q) ||
          c.topic.toLowerCase().includes(q)
        )
      })
      .sort(
        (a, b) =>
          (STATUS_PRIORITY[a.intakeStatus] ?? 9) - (STATUS_PRIORITY[b.intakeStatus] ?? 9),
      )
  }, [published, search, topic, format, status])

  return (
    <>
      <section className="pub-banner">
        <div className="nb-container">
          <span className="nb-eyebrow">Academy</span>
          <h1 className="pub-banner__title">Course catalogue</h1>
          <p className="pub-banner__subtitle">
            Compare programmes by topic, format and registration status. The listings shown here are
            examples.
          </p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <div className="pub-filter-bar">
            <div className="pub-filter-bar__grid">
              <div className="nb-field">
                <label htmlFor="cat-search" className="nb-label">
                  Search programmes
                </label>
                <input
                  id="cat-search"
                  className="nb-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by programme or skill"
                />
              </div>

              <div className="nb-field">
                <label htmlFor="cat-topic" className="nb-label">
                  Topic
                </label>
                <select
                  id="cat-topic"
                  className="nb-select"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  {topics.map((t) => (
                    <option key={t} value={t}>
                      {t === 'All' ? 'All topics' : t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="nb-field">
                <label htmlFor="cat-format" className="nb-label">
                  Training format
                </label>
                <select
                  id="cat-format"
                  className="nb-select"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                >
                  {formats.map((f) => (
                    <option key={f} value={f}>
                      {f === 'All' ? 'All formats' : f}
                    </option>
                  ))}
                </select>
              </div>

              <div className="nb-field">
                <label htmlFor="cat-status" className="nb-label">
                  Registration status
                </label>
                <select
                  id="cat-status"
                  className="nb-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s === 'All' ? 'All statuses' : s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ marginTop: 14, fontSize: 13, fontWeight: 600, color: 'var(--nb-navy)' }} aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'programme' : 'programmes'} · Open
              intakes first
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="nb-card nb-stack-3" style={{ alignItems: 'flex-start' }}>
              <h2 style={{ fontSize: 22 }}>No matching programmes</h2>
              <p style={{ color: 'var(--nb-text-muted)' }}>
                Clear the filters or try a different search term.
              </p>
              <button
                type="button"
                className="nb-btn nb-btn--secondary"
                onClick={() => {
                  setSearch('')
                  setTopic('All')
                  setFormat('All')
                  setStatus('All')
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--nb-divider)' }}>
              {filtered.map((course) => (
                <article
                  key={course.id}
                  className={`pub-catalogue-row${
                    course.intakeStatus === 'Open for Registration'
                      ? ' pub-catalogue-row--highlight'
                      : ''
                  }`}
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
          )}

          <div className="pub-callout-band pub-callout-band--mint">
            <h3>Not seeing the right intake?</h3>
            <p>Ask the Academy team to let you know when a programme opens.</p>
            <Link to="/contact?topic=Training" className="nb-btn nb-btn--secondary">
              <span>Ask about future intakes</span>
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
