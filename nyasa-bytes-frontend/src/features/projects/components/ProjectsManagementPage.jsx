import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { Pagination } from '../../../components/common/Pagination.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function ProjectsManagementPage() {
  const { db } = useApp()
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return db.projects.filter((p) => {
      if (status !== 'All' && p.visibility !== status) return false
      if (!q) return true
      return p.name.toLowerCase().includes(q) || p.technologies.toLowerCase().includes(q)
    })
  }, [db.projects, search, status])

  const techList = useMemo(() => {
    const set = new Set()
    db.projects.forEach((p) => {
      String(p.technologies || '')
        .split('·')
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((t) => set.add(t))
    })
    return [...set]
  }, [db.projects])

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Projects</h1>
          <p>Manage case studies and choose which projects appear on the public website.</p>
        </div>
        <Link to="/admin/projects/new" className="nb-btn nb-btn--primary">
          + New project
        </Link>
      </div>

      <div className="studio-toolbar-card">
        <div className="nb-tabs" role="tablist" aria-label="Projects views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={`nb-tab${tab === 'all' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('all')}
          >
            All projects
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tech'}
            className={`nb-tab${tab === 'tech' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('tech')}
          >
            Technologies
          </button>
        </div>

        {tab === 'all' && (
          <>
            <div className="studio-toolbar-filters">
              <div className="nb-field">
                <label htmlFor="prj-search" className="nb-label">Search</label>
                <input
                  id="prj-search"
                  className="nb-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name"
                />
              </div>
              <div className="nb-field">
                <label htmlFor="prj-cat" className="nb-label">Category</label>
                <select id="prj-cat" className="nb-select" defaultValue="All">
                  <option value="All">All categories</option>
                  <option value="Illustrative case study">Illustrative case study</option>
                </select>
              </div>
              <div className="nb-field">
                <label htmlFor="prj-status" className="nb-label">Status</label>
                <select
                  id="prj-status"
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
          </>
        )}
      </div>

      {tab === 'all' ? (
        <>
          <div className="studio-table-wrap">
            <table className="studio-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Type</th>
                  <th>Visibility</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td data-label="Project" className="studio-table__primary">{p.name}</td>
                    <td data-label="Type">{p.disclosure}</td>
                    <td data-label="Visibility"><StatusBadge label={p.visibility} /></td>
                    <td data-label="Updated">{p.updatedAt}</td>
                    <td data-label="Actions">
                      <Link to={`/admin/projects/${p.id}/edit`} className="nb-link nb-link--plain">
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
      ) : (
        <div className="nb-card">
          <div className="nb-row">
            {techList.map((tech) => (
              <StatusBadge key={tech} label={tech} variant="info" />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
