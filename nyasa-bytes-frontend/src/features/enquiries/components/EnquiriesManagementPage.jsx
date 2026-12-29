import { useCallback, useMemo, useState } from 'react'
import { useApp } from '../../../app/useApp.js'
import { studioOpsApi } from '../../../api/index.js'
import { formatCatDateTime } from '../../../lib/formatters.js'
import { useFocusTrap } from '../../../hooks/useFocusTrap.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { Pagination } from '../../../components/common/Pagination.jsx'
import { Button } from '../../../components/common/Button.jsx'
import { ArrowRightIcon, CloseIcon } from '../../../components/common/Icons.jsx'

export function EnquiriesManagementPage() {
  const { db, actions, notify, isLiveApi } = useApp()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedId, setSelectedId] = useState('')
  const [draftStatus, setDraftStatus] = useState('New')
  const [noteText, setNoteText] = useState('')

  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const drawerRef = useFocusTrap(drawerOpen, closeDrawer)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return db.enquiries.filter((e) => {
      if (typeFilter !== 'All' && e.type !== typeFilter) return false
      if (statusFilter !== 'All' && e.status !== statusFilter) return false
      if (!q) return true
      return (
        e.subject.toLowerCase().includes(q) ||
        e.name?.toLowerCase().includes(q) ||
        e.type.toLowerCase().includes(q)
      )
    })
  }, [db.enquiries, search, typeFilter, statusFilter])

  const selected = db.enquiries.find((e) => e.id === selectedId)

  function handleSelect(item) {
    setSelectedId(item.id)
    setDraftStatus(item.status)
    setDrawerOpen(true)
  }

  function handleSaveStatus() {
    if (!selected) return
    actions.updateEnquiryStatus(selected.id, draftStatus)
    notify({ title: 'Enquiry updated', description: `${selected.subject} marked ${draftStatus}.` })
  }

  function handleAddNote(e) {
    e.preventDefault()
    if (!selected || !noteText.trim()) return
    actions.addEnquiryNote(selected.id, noteText.trim())
    setNoteText('')
    notify({ title: 'Internal note added' })
  }

  async function handleExportCsv() {
    if (isLiveApi) {
      await studioOpsApi.enquiries.exportCsv({ q: search, type: typeFilter, status: statusFilter })
      return
    }
    const headers = ['Subject', 'Type', 'Name', 'Email', 'Status', 'Received']
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const rows = filtered.map((r) => [r.subject, r.type, r.name, r.email, r.status, r.receivedAt].map(esc).join(','))
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'nyasa-bytes-enquiries.csv'
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
    notify({ title: 'CSV exported', description: `${filtered.length} enquiries downloaded.` })
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Enquiries</h1>
          <p>Review software project, general and collaboration enquiries.</p>
        </div>
        <Button variant="secondary" onClick={handleExportCsv}>
          Export CSV
        </Button>
      </div>

      <div className="studio-toolbar-card">
        <div className="studio-toolbar-filters">
          <div className="nb-field">
            <label htmlFor="enq-search" className="nb-label">Search</label>
            <input
              id="enq-search"
              className="nb-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by enquiry subject"
            />
          </div>
          <div className="nb-field">
            <label htmlFor="enq-type" className="nb-label">Enquiry type</label>
            <select
              id="enq-type"
              className="nb-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All enquiry types</option>
              <option value="Software project">Software project</option>
              <option value="Collaboration">Collaboration</option>
              <option value="General enquiry">General enquiry</option>
              <option value="Training">Training</option>
              <option value="Workshop">Workshop</option>
            </select>
          </div>
          <div className="nb-field">
            <label htmlFor="enq-status" className="nb-label">Status</label>
            <select
              id="enq-status"
              className="nb-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Resolved">Resolved</option>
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
              <th>Request</th>
              <th>Type</th>
              <th>Status</th>
              <th>Received</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id} className={drawerOpen && selected?.id === item.id ? 'is-selected' : ''}>
                <td data-label="Request">
                  <div>
                    <div className="studio-table__primary">{item.subject}</div>
                    {item.name && (
                      <div className="studio-table__sub">{item.name} · {item.email}</div>
                    )}
                  </div>
                </td>
                <td data-label="Type">{item.type}</td>
                <td data-label="Status"><StatusBadge label={item.status} /></td>
                <td data-label="Received">{formatCatDateTime(item.receivedAt)}</td>
                <td data-label="Actions">
                  <button
                    type="button"
                    className="nb-link nb-link--plain"
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                    onClick={() => handleSelect(item)}
                  >
                    <span>Review</span>
                    <ArrowRightIcon size={13} />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--nb-text-subtle)' }}>
                  No matching enquiries. Clear the filters or try a different search term.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination total={filtered.length} page={1} pageSize={10} />

      {drawerOpen && selected && (
        <>
          <div className="studio-drawer-backdrop" onClick={closeDrawer} />
          <aside
            ref={drawerRef}
            className="studio-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="enq-drawer-title"
          >
            <div className="studio-drawer__header">
              <div>
                <span className="nb-eyebrow" style={{ marginBottom: 4 }}>Enquiry review</span>
                <h2 id="enq-drawer-title">{selected.subject}</h2>
              </div>
              <button
                type="button"
                className="nb-btn nb-btn--secondary nb-btn--sm"
                onClick={closeDrawer}
                aria-label="Close enquiry drawer"
              >
                <CloseIcon size={15} />
              </button>
            </div>

            <div className="studio-drawer__body">
              <div style={{ fontSize: 13, color: 'var(--nb-text-muted)' }}>
                <strong>{selected.name}</strong> ({selected.email})<br />
                {selected.type} · Received {formatCatDateTime(selected.receivedAt)}
              </div>

              {selected.message && (
                <div className="studio-inspector__body" style={{ marginBottom: 0 }}>
                  <p>{selected.message}</p>
                  {(selected.organisation || selected.timeframe || selected.budget) && (
                    <p style={{ marginTop: 8, fontSize: 13, color: 'var(--nb-text-subtle)' }}>
                      {[selected.organisation, selected.timeframe, selected.budget].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>
              )}

              <div className="nb-stack-3">
                <div className="nb-field">
                  <label htmlFor="enq-sel-status" className="nb-label">Status</label>
                  <select
                    id="enq-sel-status"
                    className="nb-select"
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value)}
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
                <Button variant="primary" onClick={handleSaveStatus}>
                  Save status
                </Button>
              </div>

              <form onSubmit={handleAddNote} className="nb-stack-2" style={{ borderTop: '1px solid var(--nb-divider)', paddingTop: 16 }}>
                <label htmlFor="enq-note" className="nb-label">Internal note</label>
                <input
                  id="enq-note"
                  className="nb-input"
                  maxLength={1000}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add a follow-up note for staff"
                />
                <Button type="submit" variant="secondary" size="sm">Add note</Button>
                {(selected.internalNotes || []).map((n) => (
                  <div key={n.id} style={{ fontSize: 13, color: 'var(--nb-text-muted)' }}>
                    <strong style={{ color: 'var(--nb-navy)' }}>{n.author}</strong> ({formatCatDateTime(n.createdAt)}): {n.body}
                  </div>
                ))}
              </form>
            </div>
          </aside>
        </>
      )}
    </div>
  )
}
