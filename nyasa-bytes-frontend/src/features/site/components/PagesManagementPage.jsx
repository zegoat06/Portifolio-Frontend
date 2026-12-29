import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { Pagination } from '../../../components/common/Pagination.jsx'
import { Button } from '../../../components/common/Button.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function PagesManagementPage() {
  const { db, actions, notify } = useApp()
  const [tab, setTab] = useState('pages')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false)
  const [annTitle, setAnnTitle] = useState('')
  const [annSummary, setAnnSummary] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return db.pages.filter((p) => {
      if (status !== 'All' && p.visibility !== status) return false
      if (!q) return true
      return p.title.toLowerCase().includes(q) || p.contentType.toLowerCase().includes(q)
    })
  }, [db.pages, search, status])

  function handleAddAnnouncement(e) {
    e.preventDefault()
    if (!annTitle.trim()) return
    actions.addAnnouncement({ title: annTitle.trim(), summary: annSummary.trim() })
    setAnnTitle('')
    setAnnSummary('')
    setShowAnnouncementForm(false)
    setTab('announcements')
    notify({ title: 'Announcement added' })
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Website content</h1>
          <p>Edit structured page sections, FAQs and shared website information.</p>
        </div>
        <Button variant="primary" onClick={() => setShowAnnouncementForm((v) => !v)}>
          + New announcement
        </Button>
      </div>

      {showAnnouncementForm && (
        <form className="nb-card nb-stack-3" style={{ marginBottom: 16 }} onSubmit={handleAddAnnouncement}>
          <h2 style={{ fontSize: 18 }}>Create announcement</h2>
          <input
            className="nb-input"
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Announcement headline"
          />
          <input
            className="nb-input"
            value={annSummary}
            onChange={(e) => setAnnSummary(e.target.value)}
            placeholder="Short summary"
          />
          <div className="nb-row">
            <Button type="submit" variant="primary" size="sm">Publish announcement</Button>
            <Button variant="secondary" size="sm" onClick={() => setShowAnnouncementForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      <div className="studio-toolbar-card">
        <div className="nb-tabs" role="tablist" aria-label="Website content views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pages'}
            className={`nb-tab${tab === 'pages' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('pages')}
          >
            All pages
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'announcements'}
            className={`nb-tab${tab === 'announcements' ? ' nb-tab--active' : ''}`}
            onClick={() => setTab('announcements')}
          >
            Announcements
          </button>
        </div>

        {tab === 'pages' && (
          <>
            <div className="studio-toolbar-filters">
              <div className="nb-field">
                <label htmlFor="pg-search" className="nb-label">Search</label>
                <input
                  id="pg-search"
                  className="nb-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name"
                />
              </div>
              <div className="nb-field">
                <label htmlFor="pg-cat" className="nb-label">Category</label>
                <select id="pg-cat" className="nb-select" defaultValue="All">
                  <option value="All">All categories</option>
                  <option value="Hero">Hero and featured sections</option>
                  <option value="Shared">Shared site details</option>
                </select>
              </div>
              <div className="nb-field">
                <label htmlFor="pg-status" className="nb-label">Status</label>
                <select
                  id="pg-status"
                  className="nb-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="All">All statuses</option>
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--nb-text-subtle)' }} aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
            </div>
          </>
        )}
      </div>

      {tab === 'pages' ? (
        <>
          <div className="studio-table-wrap">
            <table className="studio-table">
              <thead>
                <tr>
                  <th>Content</th>
                  <th>Content type</th>
                  <th>Visibility</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((pg) => (
                  <tr key={pg.id}>
                    <td className="studio-table__primary">{pg.title}</td>
                    <td>{pg.contentType}</td>
                    <td><StatusBadge label={pg.visibility} /></td>
                    <td>{pg.updatedAt}</td>
                    <td>
                      <Link
                        to={pg.slug === 'homepage' ? '/admin/content/homepage' : `/admin/content/${pg.slug}`}
                        className="nb-link nb-link--plain"
                      >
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
        <div className="studio-table-wrap">
          <table className="studio-table">
            <thead>
              <tr>
                <th>Announcement</th>
                <th>Summary</th>
                <th>Status</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {(db.announcements || []).map((a) => (
                <tr key={a.id}>
                  <td className="studio-table__primary">{a.title}</td>
                  <td>{a.summary}</td>
                  <td><StatusBadge label={a.visibility} /></td>
                  <td>{a.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
