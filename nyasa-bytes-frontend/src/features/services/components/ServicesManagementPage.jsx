import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { Pagination } from '../../../components/common/Pagination.jsx'
import { Button } from '../../../components/common/Button.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function ServicesManagementPage() {
  const { db, actions, notify } = useApp()
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')

  const categories = useMemo(
    () => ['All', ...new Set(db.services.map((s) => s.category))],
    [db.services],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return db.services.filter((s) => {
      if (category !== 'All' && s.category !== category) return false
      if (status !== 'All' && s.visibility !== status) return false
      if (!q) return true
      return s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    })
  }, [db.services, search, category, status])

  function moveService(index, delta) {
    const nextIdx = index + delta
    if (nextIdx < 0 || nextIdx >= db.services.length) return
    const copy = [...db.services]
    const [item] = copy.splice(index, 1)
    copy.splice(nextIdx, 0, item)
    actions.reorderServices(copy.map((s) => s.id))
    notify({ title: 'Service order updated', description: 'Public Solutions directory order saved.' })
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Services</h1>
          <p>Manage the offerings shown on the public Solutions directory.</p>
        </div>
        <Link to="/admin/services/new" className="nb-btn nb-btn--primary">
          + New service
        </Link>
      </div>

      <div className="studio-toolbar-card">
        <div className="nb-tabs" role="tablist" aria-label="Services views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={`nb-tab${tab === 'all' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('all')}
          >
            All services
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'categories'}
            className={`nb-tab${tab === 'categories' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('categories')}
          >
            Service categories
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reorder'}
            className={`nb-tab${tab === 'reorder' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('reorder')}
          >
            Reorder services
          </button>
        </div>

        {tab === 'all' && (
          <>
            <div className="studio-toolbar-filters">
              <div className="nb-field">
                <label htmlFor="svc-search" className="nb-label">Search</label>
                <input
                  id="svc-search"
                  className="nb-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name"
                />
              </div>
              <div className="nb-field">
                <label htmlFor="svc-cat" className="nb-label">Category</label>
                <select
                  id="svc-cat"
                  className="nb-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c === 'All' ? 'All categories' : c}</option>
                  ))}
                </select>
              </div>
              <div className="nb-field">
                <label htmlFor="svc-status" className="nb-label">Status</label>
                <select
                  id="svc-status"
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

      {tab === 'all' && (
        <>
          <div className="studio-table-wrap">
            <table className="studio-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Category</th>
                  <th>Visibility</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((svc) => (
                  <tr key={svc.id}>
                    <td data-label="Service" className="studio-table__primary">{svc.title}</td>
                    <td data-label="Category">{svc.category}</td>
                    <td data-label="Visibility"><StatusBadge label={svc.visibility} /></td>
                    <td data-label="Updated">{svc.updatedAt}</td>
                    <td data-label="Actions">
                      <div className="nb-row" style={{ gap: 14 }}>
                        <Link to={`/admin/services/${svc.id}/edit`} className="nb-link nb-link--plain">
                          <span>Edit</span>
                          <ArrowRightIcon size={13} />
                        </Link>
                        <Link to={`/admin/preview/service/${svc.id}`} className="nb-link nb-link--plain" style={{ color: 'var(--nb-text-muted)' }}>
                          Preview
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--nb-text-subtle)' }}>
                      No matching services. Clear the filters or try another search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination total={filtered.length} page={1} pageSize={10} />
        </>
      )}

      {tab === 'categories' && (
        <div className="studio-table-wrap">
          <table className="studio-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Services assigned</th>
              </tr>
            </thead>
            <tbody>
              {categories.filter((c) => c !== 'All').map((cat) => (
                <tr key={cat}>
                  <td className="studio-table__primary">{cat}</td>
                  <td>{db.services.filter((s) => s.category === cat).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reorder' && (
        <div className="studio-table-wrap">
          {db.services.map((svc, idx) => (
            <div key={svc.id} className="studio-reorder-row">
              <div>
                <span className="nb-eyebrow" style={{ marginBottom: 0, marginRight: 10 }}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <strong style={{ color: 'var(--nb-navy)' }}>{svc.title}</strong>
              </div>
              <div className="nb-row">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={idx === 0}
                  onClick={() => moveService(idx, -1)}
                >
                  Move up
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={idx === db.services.length - 1}
                  onClick={() => moveService(idx, 1)}
                >
                  Move down
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
