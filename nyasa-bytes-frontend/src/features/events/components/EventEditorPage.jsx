import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { slugify } from '../../../lib/formatters.js'
import { useUnsavedChanges } from '../../../hooks/useUnsavedChanges.js'
import { validateEventForm, FIELD_LIMITS } from '../../../lib/validation.js'
import { FormField } from '../../../components/common/FormField.jsx'
import { EditorPublishPanel } from '../../../components/studio/EditorPublishPanel.jsx'

export function EventEditorPage({ isNew = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { db, actions, notify, confirmAction } = useApp()
  const existing = !isNew ? db.events.find((e) => e.id === id) : null

  const [values, setValues] = useState(
    existing || {
      id: '',
      title: '',
      slug: '',
      type: 'Workshop',
      dateTimeInput: '',
      dateLabel: 'Date to be confirmed',
      shortDate: 'TBD',
      location: 'Online',
      shortDescription: '',
      status: 'Upcoming',
      registrationLink: '',
      visibility: 'Draft',
      coverImage: '',
      coverAlt: '',
    },
  )
  const [draftBanner, setDraftBanner] = useState(false)
  const [dirty, setDirty] = useState(false)
  useUnsavedChanges(dirty)

  function update(field, value) {
    setDirty(true)
    setValues((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'title' && isNew && !prev.slug) next.slug = slugify(value)
      return next
    })
  }

  async function handleSaveDraft() {
    const validationErrors = validateEventForm(values)
    if (Object.keys(validationErrors).length) {
      const firstError = Object.values(validationErrors)[0]
      notify({ title: 'Could not save', description: firstError, tone: 'error' })
      return
    }
    if (!values.title.trim()) {
      notify({ title: 'Add an event title', description: 'Title is required to save.', tone: 'error' })
      return
    }
    const saved = await actions.saveEvent({ ...values, visibility: 'Draft', dateLabel: values.dateTimeInput || values.dateLabel })
    setValues((v) => ({ ...v, id: saved.id }))
    setDirty(false)
    setDraftBanner(true)
    notify({ title: 'Changes saved', description: 'Event draft saved.' })
  }

  async function handlePublish() {
    const validationErrors = validateEventForm(values)
    if (Object.keys(validationErrors).length) {
      notify({ title: 'Could not publish', description: Object.values(validationErrors)[0], tone: 'error' })
      return
    }
    await actions.publishEvent({ ...values, visibility: 'Published', dateLabel: values.dateTimeInput || values.dateLabel })
    setDirty(false)
    notify({ title: 'Event published', description: `${values.title} is live on Community.` })
    navigate('/admin/community')
  }

  function handleArchive() {
    if (!values.id && !existing) {
      navigate('/admin/community')
      return
    }
    confirmAction({
      title: 'Archive this event?',
      message: 'It will be removed from the public Community page.',
      confirmLabel: 'Archive event',
      onConfirm: () => {
        actions.archiveEvent(values.id || existing.id)
        notify({ title: 'Event archived' })
        navigate('/admin/community')
      },
    })
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>{isNew ? 'New event' : 'Edit event'}</h1>
          <p>Update an event listing and how visitors can participate.</p>
        </div>
      </div>

      {draftBanner && (
        <div className="nb-alert nb-alert--success" style={{ marginBottom: 20 }}>
          ✓ Draft saved. Your unpublished changes are not visible on the website.
        </div>
      )}

      <div className="studio-editor-grid">
        <div className="studio-editor-card">
          <h2>Community details</h2>

          <FormField id="evt-title" label="Event title" required>
            <input
              id="evt-title"
              className="nb-input"
              value={values.title}
              maxLength={FIELD_LIMITS.title}
              onChange={(e) => update('title', e.target.value)}
            />
          </FormField>

          <FormField id="evt-type" label="Event type" required>
            <select
              id="evt-type"
              className="nb-select"
              value={values.type}
              onChange={(e) => update('type', e.target.value)}
            >
              <option value="Workshop">Workshop</option>
              <option value="Initiative">Initiative</option>
              <option value="Talk">Talk</option>
            </select>
          </FormField>

          <FormField id="evt-dt" label="Date and time">
            <input
              id="evt-dt"
              className="nb-input"
              value={values.dateTimeInput}
              onChange={(e) => update('dateTimeInput', e.target.value)}
              placeholder="23 January 2027 · 10:00 CAT"
            />
          </FormField>

          <FormField id="evt-loc" label="Location or format">
            <input
              id="evt-loc"
              className="nb-input"
              value={values.location}
              onChange={(e) => update('location', e.target.value)}
              placeholder="Online"
            />
          </FormField>

          <FormField id="evt-desc" label="Description" required>
            <textarea
              id="evt-desc"
              className="nb-textarea"
              value={values.shortDescription}
              maxLength={FIELD_LIMITS.shortDescription}
              onChange={(e) => update('shortDescription', e.target.value)}
            />
          </FormField>

          <FormField id="evt-status" label="Event status">
            <select
              id="evt-status"
              className="nb-select"
              value={values.status}
              onChange={(e) => update('status', e.target.value)}
            >
              <option value="Upcoming">Upcoming</option>
              <option value="Planned">Planned</option>
              <option value="Completed">Completed</option>
            </select>
          </FormField>

          <FormField id="evt-link" label="Registration link">
            <input
              id="evt-link"
              className="nb-input"
              value={values.registrationLink}
              maxLength={FIELD_LIMITS.url}
              onChange={(e) => update('registrationLink', e.target.value)}
              placeholder="Add an approved registration URL"
            />
          </FormField>
        </div>

        <EditorPublishPanel
          statusBadge={values.visibility === 'Published' && !draftBanner ? 'Published' : 'Draft changes'}
          onSaveDraft={handleSaveDraft}
          onPreview={() => navigate(`/community/${values.slug || existing?.slug || ''}`)}
          onPublish={handlePublish}
          onArchive={handleArchive}
          archiveLabel="Archive event"
          coverImage={values.coverImage}
          coverAlt={values.coverAlt}
          onCoverChange={(url) => update('coverImage', url)}
          onCoverAltChange={(alt) => update('coverAlt', alt)}
        />
      </div>
    </div>
  )
}
