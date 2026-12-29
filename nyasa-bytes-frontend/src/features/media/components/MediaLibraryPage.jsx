import { useMemo, useRef, useState } from 'react'
import { useApp } from '../../../app/useApp.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { FormField } from '../../../components/common/FormField.jsx'
import { Button } from '../../../components/common/Button.jsx'

export function MediaLibraryPage() {
  const { db, actions, notify, isLiveApi } = useApp()
  const fileRef = useRef(null)
  const [search, setSearch] = useState('')
  const [usedOn, setUsedOn] = useState('All')
  const [selectedId, setSelectedId] = useState(db.media[0]?.id || '')

  const selected = db.media.find((m) => m.id === selectedId) || db.media[0]
  const [editName, setEditName] = useState(selected?.name || '')
  const [editAlt, setEditAlt] = useState(selected?.altText || '')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return db.media.filter((m) => {
      if (usedOn !== 'All' && !m.usedOn.toLowerCase().includes(usedOn.toLowerCase())) return false
      if (!q) return true
      return m.name.toLowerCase().includes(q) || m.altText.toLowerCase().includes(q)
    })
  }, [db.media, search, usedOn])

  function handleSelect(item) {
    setSelectedId(item.id)
    setEditName(item.name)
    setEditAlt(item.altText)
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      notify({ title: 'Unsupported file', description: 'Upload a PNG or JPG image.', tone: 'error' })
      e.target.value = ''
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      notify({ title: 'Image too large', description: 'Choose an image smaller than 10 MB.', tone: 'error' })
      e.target.value = ''
      return
    }
    if (isLiveApi) {
      try {
        const added = await actions.addMediaItem({
          file,
          name: file.name.replace(/\.[^.]+$/, ''),
          altText: '',
        })
        handleSelect(added)
        notify({ title: 'Image uploaded', description: 'Add alternative text before using on a page.' })
        return
      } catch (err) {
        notify({ title: 'Upload failed', description: err.detail || 'The image could not be uploaded.', tone: 'error' })
        return
      }
    }
    const reader = new FileReader()
    reader.onload = () => {
      const added = actions.addMediaItem({
        name: file.name.replace(/\.[^.]+$/, ''),
        altText: '',
        dimensions: `${Math.round(file.size / 1024)} KB`,
        url: String(reader.result || ''),
      })
      handleSelect(added)
      notify({ title: 'Image uploaded', description: 'Add alternative text before using on a page.' })
    }
    reader.readAsDataURL(file)
  }

  function handleSaveDetails(e) {
    e.preventDefault()
    if (!selected) return
    if (!editAlt.trim()) {
      notify({ title: 'Alternative text required', description: 'Describe the image for accessibility.', tone: 'error' })
      return
    }
    actions.updateMediaItem(selected.id, { name: editName.trim(), altText: editAlt.trim() })
    notify({ title: 'Image details saved', description: `${editName} updated.` })
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Media library</h1>
          <p>Upload and reuse website images, and keep alternative text up to date.</p>
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg"
            className="sr-only"
            onChange={handleUpload}
          />
          <Button variant="primary" onClick={() => fileRef.current?.click()}>
            + Upload image
          </Button>
        </div>
      </div>

      <div className="studio-toolbar-card">
        <div className="nb-form-grid">
          <div className="nb-field">
            <label htmlFor="med-search" className="nb-label">Search images</label>
            <input
              id="med-search"
              className="nb-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or description"
            />
          </div>
          <div className="nb-field">
            <label htmlFor="med-used" className="nb-label">Used on</label>
            <select
              id="med-used"
              className="nb-select"
              value={usedOn}
              onChange={(e) => setUsedOn(e.target.value)}
            >
              <option value="All">All pages</option>
              <option value="Homepage">Homepage</option>
              <option value="Services">Services</option>
              <option value="Not assigned">Not assigned</option>
            </select>
          </div>
        </div>
      </div>

      <div style={{ fontSize: 13, color: 'var(--nb-text-subtle)', marginBottom: 12 }}>
        {filtered.length} {filtered.length === 1 ? 'image' : 'images'} · Library content
      </div>

      <div className="studio-media-grid">
        <div className="studio-media-list">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`studio-media-tile${selected?.id === item.id ? ' studio-media-tile--selected' : ''}`}
              onClick={() => handleSelect(item)}
            >
              <img src={item.url} alt={item.altText || item.name} className="studio-media-tile__img" />
              <div className="studio-media-tile__meta">
                <div>
                  <div className="studio-media-tile__name">{item.name}</div>
                  <div className="studio-media-tile__info">
                    {item.meta} · {item.dimensions}
                  </div>
                </div>
                {item.inUse && <StatusBadge label="In use" variant="mint" />}
              </div>
            </button>
          ))}
        </div>

        {selected && (
          <form className="nb-card nb-stack-4" onSubmit={handleSaveDetails}>
            <h2 style={{ fontSize: 22 }}>Image details</h2>
            <FormField id="med-name" label="Display name">
              <input
                id="med-name"
                className="nb-input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </FormField>

            <FormField
              id="med-alt"
              label="Alternative text"
              required
              help="Describe the image for someone who cannot see it."
            >
              <textarea
                id="med-alt"
                className="nb-textarea"
                style={{ minHeight: 88 }}
                value={editAlt}
                onChange={(e) => setEditAlt(e.target.value)}
              />
            </FormField>

            <div style={{ fontSize: 13 }}>
              <strong>Used in:</strong>{' '}
              <span style={{ color: 'var(--nb-text-muted)' }}>{selected.usedOn}</span>
            </div>

            <div>
              <Button type="submit" variant="primary">
                Save image details
              </Button>
            </div>
          </form>
        )}
      </div>

      <div className="nb-alert nb-alert--success" style={{ marginTop: 20 }}>
        Before uploading: use a compressed web image and write alternative text. To replace an
        image, check the pages that use it first.
      </div>
    </div>
  )
}
