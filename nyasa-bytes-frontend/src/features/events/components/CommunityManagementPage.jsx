import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { Pagination } from '../../../components/common/Pagination.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function CommunityManagementPage() {
  const { db } = useApp()
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return db.events.filter((e) => {
      if (tab === 'initiatives' && e.type !== 'Initiative') return false
      if (category !== 'All' && e.type !== category) return false
      if (status !== 'All' && e.visibility !== status) return false
      if (!q) return true
      return e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q)
    })
  }, [db.events, tab, search, category, status])

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Community</h1>
          <p>Manage workshops, events, outreach and mentorship initiatives.</p>
        </div>
        <Link to="/admin/community/new" className="nb-btn nb-btn--primary">
          + New event
        </Link>
      </div>

      <div className="studio-toolbar-card">
        <div className="nb-tabs" role="tablist" aria-label="Community views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={`nb-tab${tab === 'all' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('all')}
          >
            All events
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'initiatives'}
            className={`nb-tab${tab === 'initiatives' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('initiatives')}
          >
            Initiatives
          </button>
        </div>

        <div className="studio-toolbar-filters">
          <div className="nb-field">
            <label htmlFor="cm-search" className="nb-label">Search</label>
            <input
              id="cm-search"
              className="nb-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name"
            />
          </div>
          <div className="nb-field">
            <label htmlFor="cm-cat" className="nb-label">Event type</label>
            <select
              id="cm-cat"
              className="nb-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All event types</option>
              <option value="Workshop">Workshop</option>
              <option value="Initiative">Initiative</option>
            </select>
          </div>
          <div className="nb-field">
            <label htmlFor="cm-status" className="nb-label">Status</label>
            <select
              id="cm-status"
              className="nb-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--nb-text-subtle)' }} aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
        </div>
      </div>

      <div className="studio-table-wrap">
        <table className="studio-table">
          <thead>
            <tr>
              <th>Event or initiative</th>
              <th>Date / location</th>
              <th>Event status</th>
              <th>Visibility</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((evt) => (
              <tr key={evt.id}>
                <td data-label="Event" className="studio-table__primary">{evt.title}</td>
                <td data-label="Date / location">{evt.dateTimeInput || `${evt.dateLabel} · ${evt.location}`}</td>
                <td data-label="Event status"><StatusBadge label={evt.status} /></td>
                <td data-label="Visibility"><StatusBadge label={evt.visibility} /></td>
                <td data-label="Actions">
                  <Link to={`/admin/community/${evt.id}/edit`} className="nb-link nb-link--plain">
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
    </div>
  )
}
