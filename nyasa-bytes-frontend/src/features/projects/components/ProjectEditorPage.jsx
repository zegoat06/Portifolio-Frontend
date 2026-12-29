import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { slugify } from '../../../lib/formatters.js'
import { useUnsavedChanges } from '../../../hooks/useUnsavedChanges.js'
import { validateProjectForm, FIELD_LIMITS } from '../../../lib/validation.js'
import { FormField } from '../../../components/common/FormField.jsx'
import { EditorPublishPanel } from '../../../components/studio/EditorPublishPanel.jsx'

export function ProjectEditorPage({ isNew = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { db, actions, notify, confirmAction } = useApp()
  const existing = !isNew ? db.projects.find((p) => p.id === id) : null

  const [values, setValues] = useState(
    existing || {
      id: '',
      name: '',
      slug: '',
      category: 'Operations',
      disclosure: 'Illustrative case study',
      subtitle: '',
      problem: '',
      solution: '',
      howItWorks: '',
      technologies: '',
      screenshotDescription: '',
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
      if (field === 'name' && isNew && !prev.slug) next.slug = slugify(value)
      return next
    })
  }

  async function handleSaveDraft() {
    const validationErrors = validateProjectForm(values)
    if (Object.keys(validationErrors).length) {
      notify({ title: 'Could not save', description: Object.values(validationErrors)[0], tone: 'error' })
      return
    }
    const saved = await actions.saveProject({ ...values, visibility: 'Draft' })
    setValues((v) => ({ ...v, id: saved.id }))
    setDirty(false)
    setDraftBanner(true)
    notify({ title: 'Changes saved', description: 'Case study draft saved.' })
  }

  async function handlePublish() {
    const validationErrors = validateProjectForm(values)
    if (Object.keys(validationErrors).length) {
      notify({ title: 'Could not publish', description: Object.values(validationErrors)[0], tone: 'error' })
      return
    }
    await actions.publishProject({ ...values, visibility: 'Published' })
    setDirty(false)
    notify({ title: 'Case study published', description: `${values.name} is live.` })
    navigate('/admin/projects')
  }

  function handleArchive() {
    if (!values.id && !existing) {
      navigate('/admin/projects')
      return
    }
    confirmAction({
      title: 'Archive this project?',
      message: 'It will be removed from the public website.',
      confirmLabel: 'Archive project',
      onConfirm: () => {
        actions.archiveProject(values.id || existing.id)
        notify({ title: 'Project archived' })
        navigate('/admin/projects')
      },
    })
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>{isNew ? 'New case study' : 'Edit case study'}</h1>
          <p>Manage the content and media shown in a case study.</p>
        </div>
      </div>

      {draftBanner && (
        <div className="nb-alert nb-alert--success" style={{ marginBottom: 20 }}>
          ✓ Draft saved. Your unpublished changes are not visible on the website.
        </div>
      )}

      <div className="studio-editor-grid">
        <div className="studio-editor-card">
          <h2>Project details</h2>

          <FormField id="prj-name" label="Project name" required>
            <input
              id="prj-name"
              className="nb-input"
              value={values.name}
              maxLength={FIELD_LIMITS.title}
              onChange={(e) => update('name', e.target.value)}
            />
          </FormField>

          <FormField id="prj-disc" label="Disclosure">
            <input
              id="prj-disc"
              className="nb-input"
              value={values.disclosure}
              onChange={(e) => update('disclosure', e.target.value)}
            />
          </FormField>

          <FormField id="prj-problem" label="Problem addressed" required>
            <input
              id="prj-problem"
              className="nb-input"
              value={values.problem}
              maxLength={FIELD_LIMITS.shortDescription}
              onChange={(e) => update('problem', e.target.value)}
            />
          </FormField>

          <FormField id="prj-solution" label="Proposed solution" required>
            <input
              id="prj-solution"
              className="nb-input"
              value={values.solution}
              maxLength={FIELD_LIMITS.shortDescription}
              onChange={(e) => update('solution', e.target.value)}
            />
          </FormField>

          <FormField id="prj-tech" label="Technologies">
            <input
              id="prj-tech"
              className="nb-input"
              value={values.technologies}
              maxLength={FIELD_LIMITS.technology}
              onChange={(e) => update('technologies', e.target.value)}
              placeholder="React · PostgreSQL"
            />
          </FormField>

          <FormField id="prj-shot" label="Screenshot description">
            <input
              id="prj-shot"
              className="nb-input"
              value={values.screenshotDescription}
              onChange={(e) => update('screenshotDescription', e.target.value)}
            />
          </FormField>
        </div>

        <EditorPublishPanel
          statusBadge={values.visibility === 'Published' && !draftBanner ? 'Published' : 'Draft changes'}
          onSaveDraft={handleSaveDraft}
          onPreview={() => navigate(`/projects/${values.slug || existing?.slug || ''}`)}
          onPublish={handlePublish}
          onArchive={handleArchive}
          archiveLabel="Archive project"
          coverImage={values.coverImage}
          coverAlt={values.coverAlt}
          onCoverChange={(url) => update('coverImage', url)}
          onCoverAltChange={(alt) => update('coverAlt', alt)}
        />
      </div>
    </div>
  )
}
