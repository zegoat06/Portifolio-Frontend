import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { FormField } from '../../../components/common/FormField.jsx'
import { EditorPublishPanel } from '../../../components/studio/EditorPublishPanel.jsx'
import { useUnsavedChanges } from '../../../hooks/useUnsavedChanges.js'
import { FIELD_LIMITS } from '../../../lib/validation.js'

export function PageContentEditorPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { db, actions, notify } = useApp()
  const page = db.pages.find((p) => p.slug === slug) || db.pages[0]
  const [values, setValues] = useState({ ...page })
  const [dirty, setDirty] = useState(false)
  useUnsavedChanges(dirty)

  function update(field, value) {
    setDirty(true)
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSave(visibility) {
    await actions.updatePage(page.id, { ...values, visibility }, {
      activityLabel: visibility === 'Published' ? 'Published' : 'Draft updated',
    })
    setDirty(false)
    notify({ title: visibility === 'Published' ? 'Page published' : 'Draft saved' })
    if (visibility === 'Published') navigate('/admin/content')
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Edit {page.title}</h1>
          <p>{page.contentType}</p>
        </div>
      </div>

      <div className="studio-editor-grid">
        <div className="studio-editor-card">
          <h2>Content details</h2>
          <FormField id="pg-title" label="Page title">
            <input
              id="pg-title"
              className="nb-input"
              value={values.title || ''}
              maxLength={FIELD_LIMITS.title}
              onChange={(e) => update('title', e.target.value)}
            />
          </FormField>

          <FormField id="pg-body" label="Summary / body copy">
            <textarea
              id="pg-body"
              className="nb-textarea"
              value={values.body || ''}
              maxLength={FIELD_LIMITS.body}
              onChange={(e) => update('body', e.target.value)}
            />
          </FormField>

          {'vision' in page && (
            <FormField id="pg-vision" label="Our vision">
              <input
                id="pg-vision"
                className="nb-input"
                value={values.vision || ''}
                maxLength={FIELD_LIMITS.body}
                onChange={(e) => update('vision', e.target.value)}
              />
            </FormField>
          )}

          {'mission' in page && (
            <FormField id="pg-mission" label="Our mission">
              <input
                id="pg-mission"
                className="nb-input"
                value={values.mission || ''}
                maxLength={FIELD_LIMITS.body}
                onChange={(e) => update('mission', e.target.value)}
              />
            </FormField>
          )}

          {'tagline' in page && (
            <FormField id="pg-tagline" label="Footer tagline">
              <input
                id="pg-tagline"
                className="nb-input"
                value={values.tagline || ''}
                maxLength={300}
                onChange={(e) => update('tagline', e.target.value)}
              />
            </FormField>
          )}
        </div>

        <EditorPublishPanel
          statusBadge={values.visibility === 'Published' ? 'Published' : 'Draft changes'}
          onSaveDraft={() => handleSave('Draft')}
          onPublish={() => handleSave('Published')}
          onPreview={() => navigate(page.slug === 'about' ? '/about' : '/contact')}
        />
      </div>
    </div>
  )
}
