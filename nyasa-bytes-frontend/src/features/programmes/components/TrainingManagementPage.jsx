import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { Pagination } from '../../../components/common/Pagination.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function TrainingManagementPage() {
  const { db } = useApp()
  const [tab, setTab] = useState('programmes')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')

  const topics = useMemo(() => ['All', ...new Set(db.programmes.map((p) => p.topic))], [db.programmes])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return db.programmes.filter((p) => {
      if (category !== 'All' && p.topic !== category) return false
      if (status !== 'All' && p.intakeStatus !== status) return false
      if (!q) return true
      return p.title.toLowerCase().includes(q) || p.format.toLowerCase().includes(q)
    })
  }, [db.programmes, search, category, status])

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Training</h1>
          <p>Manage programme information, intake dates and registrations.</p>
        </div>
        <Link to="/admin/training/new" className="nb-btn nb-btn--primary">
          + New course
        </Link>
      </div>

      <div className="studio-toolbar-card">
        <div className="nb-tabs" role="tablist" aria-label="Training views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'programmes'}
            className={`nb-tab${tab === 'programmes' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('programmes')}
          >
            All programmes
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'instructors'}
            className={`nb-tab${tab === 'instructors' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('instructors')}
          >
            Instructors
          </button>
        </div>

        {tab === 'programmes' && (
          <>
            <div className="studio-toolbar-filters">
              <div className="nb-field">
                <label htmlFor="tr-search" className="nb-label">Search</label>
                <input
                  id="tr-search"
                  className="nb-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name"
                />
              </div>
              <div className="nb-field">
                <label htmlFor="tr-cat" className="nb-label">Category</label>
                <select
                  id="tr-cat"
                  className="nb-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {topics.map((t) => (
                    <option key={t} value={t}>{t === 'All' ? 'All topics' : t}</option>
                  ))}
                </select>
              </div>
              <div className="nb-field">
                <label htmlFor="tr-status" className="nb-label">Status</label>
                <select
                  id="tr-status"
                  className="nb-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="All">All statuses</option>
                  <option value="Open for Registration">Open for Registration</option>
                  <option value="Coming Soon">Coming Soon</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Registration Closed">Registration Closed</option>
                </select>
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--nb-text-subtle)' }} aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
            </div>
          </>
        )}
      </div>

      {tab === 'programmes' && (
        <>
          <div className="studio-table-wrap">
            <table className="studio-table">
              <thead>
                <tr>
                  <th>Programme</th>
                  <th>Format</th>
                  <th>Intake status</th>
                  <th>Visibility</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((course) => (
                  <tr key={course.id}>
                    <td data-label="Programme" className="studio-table__primary">{course.title}</td>
                    <td data-label="Format">{course.format}</td>
                    <td data-label="Intake status"><StatusBadge label={course.intakeStatus} /></td>
                    <td data-label="Visibility"><StatusBadge label={course.visibility} /></td>
                    <td data-label="Actions">
                      <Link to={`/admin/training/${course.id}/edit`} className="nb-link nb-link--plain">
                        <span>Edit</span>
                        <ArrowRightIcon size={13} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination total={filtered.length} page={1} pageSize={10} />
        </>
      )}

      {tab === 'instructors' && (
        <div className="studio-table-wrap">
          <table className="studio-table">
            <thead>
              <tr>
                <th>Instructor</th>
                <th>Specialty</th>
                <th>Availability</th>
                <th>Assigned programmes</th>
              </tr>
            </thead>
            <tbody>
              {db.instructors.map((ins) => (
                <tr key={ins.id}>
                  <td className="studio-table__primary">{ins.name}</td>
                  <td>{ins.specialty}</td>
                  <td><StatusBadge label={ins.availability} variant="mint" /></td>
                  <td>{ins.assignedCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
