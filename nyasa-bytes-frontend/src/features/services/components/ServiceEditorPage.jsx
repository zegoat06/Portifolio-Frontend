import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { ApiError } from '../../../api/httpClient.js'
import { slugify } from '../../../lib/formatters.js'
import { validateServiceForm } from '../../../lib/validation.js'
import { FIELD_LIMITS } from '../../../lib/validation.js'
import { useUnsavedChanges } from '../../../hooks/useUnsavedChanges.js'
import { FormField } from '../../../components/common/FormField.jsx'
import { EditorPublishPanel } from '../../../components/studio/EditorPublishPanel.jsx'
import { RichTextMock } from '../../../components/studio/RichTextMock.jsx'

export function ServiceEditorPage({ isNew = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { db, actions, notify, confirmAction } = useApp()

  const existing = !isNew ? db.services.find((s) => s.id === id) : null

  const [values, setValues] = useState(() =>
    existing
      ? {
          ...existing,
          deliverablesText: (existing.deliverables || []).join(', '),
        }
      : {
          id: '',
          title: '',
          slug: '',
          category: 'Web',
          shortDescription: '',
          detailedExplanation: '',
          targetAudience: '',
          problemsSolved: '',
          deliverablesText: '',
          ctaLabel: 'Request a quote',
          relatedProjectSlug: db.projects[0]?.slug || '',
          order: String(db.services.length + 1).padStart(2, '0'),
          coverImage: '',
          coverAlt: '',
          visibility: 'Draft',
        },
  )
  const [errors, setErrors] = useState({})
  const [draftBanner, setDraftBanner] = useState(Boolean(existing?.draftSaved))
  const [dirty, setDirty] = useState(false)
  useUnsavedChanges(dirty)

  function update(field, value) {
    setDirty(true)
    setValues((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'title' && isNew && !prev.slug) {
        next.slug = slugify(value)
      }
      return next
    })
    if (errors[field]) setErrors((e) => ({ ...e, [field]: '' }))
  }

  function buildPayload(visibility) {
    return {
      ...values,
      deliverables: String(values.deliverablesText || '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      visibility: visibility || values.visibility || 'Draft',
      draftSaved: visibility === 'Draft' || !visibility,
    }
  }

  async function handleSaveDraft() {
    const nextErrors = validateServiceForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return null

    try {
      const saved = await actions.saveService(buildPayload('Draft'), { activityLabel: 'Draft updated' })
      setValues((v) => ({ ...v, id: saved.id, version: saved.version }))
      setDraftBanner(true)
      setDirty(false)
      notify({
        title: 'Changes saved',
        description: 'This draft is saved. It is not visible on the public website.',
      })
      return saved
    } catch (err) {
      if (err instanceof ApiError && err.code === 'STALE_VERSION') {
        notify({ title: 'Version conflict', description: err.detail, tone: 'error' })
        return null
      }
      if (err instanceof ApiError && err.code === 'PUBLISH_CHECKS_FAILED') {
        setErrors(err.toFieldErrors())
        notify({ title: 'Could not save', description: err.detail, tone: 'error' })
        return null
      }
      throw err
    }
  }

  async function handlePreview() {
    const saved = await handleSaveDraft()
    if (!saved) return
    navigate(`/admin/preview/service/${saved.id}`)
  }

  async function handlePublish() {
    const nextErrors = validateServiceForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      notify({
        title: 'Could not publish',
        description: 'Add a title, valid URL slug and short description, then try again.',
        tone: 'error',
      })
      return
    }
    const saved = await actions.saveService(buildPayload(values.visibility || 'Draft'), {
      activityLabel: 'Ready to publish',
    })
    setDirty(false)
    navigate(`/admin/services/${saved.id}/publish`)
  }

  function handleArchive() {
    if (!existing && !values.id) {
      navigate('/admin/services')
      return
    }
    confirmAction({
      title: 'Archive this service?',
      message: 'It will be removed from the public website. You can restore it later.',
      confirmLabel: 'Archive service',
      onConfirm: () => {
        actions.archiveService(values.id || existing.id)
        notify({ title: 'Service archived', description: 'Removed from the public Solutions directory.' })
        navigate('/admin/services')
      },
    })
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>{isNew ? 'New service' : 'Edit service'}</h1>
          <p>
            {isNew
              ? 'Create a new offering for the public Solutions directory.'
              : `Update the ${values.title || 'service'} details and enquiry button.`}
          </p>
        </div>
      </div>

      {draftBanner && (
        <div className="nb-alert nb-alert--success" style={{ marginBottom: 20 }}>
          ✓ Draft saved. Your unpublished changes are not visible on the website.
        </div>
      )}

      <div className="studio-editor-grid">
        <div className="studio-editor-card">
          <h2>Service details</h2>

          <FormField id="svc-title" label="Title" required error={errors.title}>
            <input
              id="svc-title"
              className={`nb-input${errors.title ? ' nb-input--error' : ''}`}
              value={values.title}
              maxLength={FIELD_LIMITS.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="e.g. Web development"
            />
          </FormField>

          <div className="nb-form-grid">
            <FormField id="svc-slug" label="URL slug" required error={errors.slug}>
              <input
                id="svc-slug"
                className={`nb-input${errors.slug ? ' nb-input--error' : ''}`}
                value={values.slug}
                maxLength={FIELD_LIMITS.slug}
                onChange={(e) => update('slug', e.target.value)}
                placeholder="web-development"
              />
            </FormField>

            <FormField id="svc-category" label="Service category" required>
              <select
                id="svc-category"
                className="nb-select"
                value={values.category}
                onChange={(e) => update('category', e.target.value)}
              >
                <option value="Web">Web</option>
                <option value="Systems">Systems</option>
                <option value="Design">Design</option>
                <option value="Mobile">Mobile</option>
                <option value="Consulting">Consulting</option>
                <option value="Security">Security</option>
              </select>
            </FormField>
          </div>

          <FormField id="svc-short" label="Short description" required error={errors.shortDescription}>
            <input
              id="svc-short"
              className={`nb-input${errors.shortDescription ? ' nb-input--error' : ''}`}
              value={values.shortDescription}
              maxLength={FIELD_LIMITS.shortDescription}
              onChange={(e) => update('shortDescription', e.target.value)}
              placeholder="One-line summary shown on the Solutions directory"
            />
          </FormField>

          <FormField id="svc-detail" label="Detailed explanation">
            <RichTextMock
              id="svc-detail"
              value={values.detailedExplanation}
              onChange={(val) => update('detailedExplanation', val)}
              placeholder="Explain how your team approaches this service."
            />
          </FormField>

          <FormField id="svc-audience" label="Target audience">
            <input
              id="svc-audience"
              className="nb-input"
              value={values.targetAudience}
              onChange={(e) => update('targetAudience', e.target.value)}
              placeholder="Who benefits most from this service?"
            />
          </FormField>

          <FormField id="svc-problems" label="Problems solved">
            <input
              id="svc-problems"
              className="nb-input"
              value={values.problemsSolved}
              onChange={(e) => update('problemsSolved', e.target.value)}
              placeholder="Slow, outdated or hard-to-maintain websites"
            />
          </FormField>

          <FormField id="svc-deliverables" label="Key deliverables" help="Comma-separated list">
            <input
              id="svc-deliverables"
              className="nb-input"
              value={values.deliverablesText}
              onChange={(e) => update('deliverablesText', e.target.value)}
              placeholder="UX design, development, testing and CMS handover"
            />
          </FormField>

          <FormField id="svc-cta" label="Enquiry button label">
            <input
              id="svc-cta"
              className="nb-input"
              value={values.ctaLabel}
              onChange={(e) => update('ctaLabel', e.target.value)}
              placeholder="Request a quote"
            />
          </FormField>

          <FormField id="svc-project" label="Related project">
            <select
              id="svc-project"
              className="nb-select"
              value={values.relatedProjectSlug}
              onChange={(e) => update('relatedProjectSlug', e.target.value)}
            >
              {db.projects.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name} · {p.disclosure}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="svc-order" label="Display order">
            <input
              id="svc-order"
              className="nb-input"
              value={values.order}
              onChange={(e) => update('order', e.target.value)}
            />
          </FormField>
        </div>

        <EditorPublishPanel
          statusBadge={values.visibility === 'Published' && !draftBanner ? 'Published' : 'Draft changes'}
          onSaveDraft={handleSaveDraft}
          onPreview={handlePreview}
          onPublish={handlePublish}
          onArchive={handleArchive}
          archiveLabel="Archive service"
          coverImage={values.coverImage}
          coverAlt={values.coverAlt}
          onCoverChange={(url) => update('coverImage', url)}
          onCoverAltChange={(alt) => update('coverAlt', alt)}
        />
      </div>
    </div>
  )
}
