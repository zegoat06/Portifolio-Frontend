import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { useUnsavedChanges } from '../../../hooks/useUnsavedChanges.js'
import { FormField } from '../../../components/common/FormField.jsx'
import { EditorPublishPanel } from '../../../components/studio/EditorPublishPanel.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'
import { FIELD_LIMITS } from '../../../lib/validation.js'

export function HomepageEditorPage() {
  const { db, actions, notify, confirmAction } = useApp()
  const navigate = useNavigate()
  const home = db.pages.find((p) => p.slug === 'homepage')

  const [values, setValues] = useState({ ...home })
  const [draftBanner, setDraftBanner] = useState(Boolean(home?.draftSaved))
  const [dirty, setDirty] = useState(false)
  useUnsavedChanges(dirty)

  function update(field, value) {
    setDirty(true)
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSaveDraft() {
    await actions.updatePage(home.id, { ...values, draftSaved: true }, { activityLabel: 'Draft updated' })
    setDraftBanner(true)
    setDirty(false)
    notify({ title: 'Changes saved', description: 'Homepage draft saved.' })
  }

  async function handlePublish() {
    await actions.publishPage(home.id, { ...values, draftSaved: false })
    setDraftBanner(false)
    setDirty(false)
    notify({ title: 'Homepage published', description: 'Changes are now live on the public homepage.' })
  }

  function handleRestore() {
    confirmAction({
      title: 'Restore previous version?',
      message: 'This will restore the default hero headline and supporting copy.',
      confirmLabel: 'Restore version',
      onConfirm: () => {
        const defaults = {
          heroHeadline: 'Building Technology. Empowering People.',
          heroSupportingCopy:
            'From custom software solutions to practical technology education, Nyasa Bytes helps businesses grow and people develop the skills to shape the digital future.',
        }
        setValues((prev) => ({ ...prev, ...defaults }))
        actions.updatePage(home.id, defaults, { activityLabel: 'Version restored' })
        notify({ title: 'Previous version restored' })
      },
    })
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Edit homepage</h1>
          <p>Update the hero, featured content and footer call to action without editing code.</p>
        </div>
      </div>

      {draftBanner && (
        <div className="nb-alert nb-alert--success" style={{ marginBottom: 20 }}>
          ✓ Draft saved. Your unpublished changes are not visible on the website.
        </div>
      )}

      <div className="studio-editor-grid">
        <div className="studio-editor-card">
          <h2>Page sections</h2>

          <FormField id="hm-head" label="Hero headline" required>
            <input
              id="hm-head"
              className="nb-input"
              value={values.heroHeadline || ''}
              maxLength={FIELD_LIMITS.title}
              onChange={(e) => update('heroHeadline', e.target.value)}
            />
          </FormField>

          <FormField id="hm-copy" label="Hero supporting copy" required>
            <input
              id="hm-copy"
              className="nb-input"
              value={values.heroSupportingCopy || ''}
              maxLength={FIELD_LIMITS.shortDescription}
              onChange={(e) => update('heroSupportingCopy', e.target.value)}
            />
          </FormField>

          <FormField id="hm-p-label" label="Primary action label">
            <input
              id="hm-p-label"
              className="nb-input"
              value={values.primaryActionLabel || ''}
              onChange={(e) => update('primaryActionLabel', e.target.value)}
            />
          </FormField>

          <FormField id="hm-p-target" label="Primary action target">
            <select
              id="hm-p-target"
              className="nb-select"
              value={values.primaryActionTarget || '/solutions'}
              onChange={(e) => update('primaryActionTarget', e.target.value)}
            >
              <option value="/solutions">Solutions</option>
              <option value="/contact/project-enquiry">Project enquiry</option>
              <option value="/about">About</option>
            </select>
          </FormField>

          <FormField id="hm-s-target" label="Secondary action target">
            <select
              id="hm-s-target"
              className="nb-select"
              value={values.secondaryActionTarget || '/academy'}
              onChange={(e) => update('secondaryActionTarget', e.target.value)}
            >
              <option value="/academy">Academy</option>
              <option value="/academy/catalogue">Course catalogue</option>
              <option value="/community">Community</option>
            </select>
          </FormField>

          <div className="nb-stack-2">
            <span className="nb-label">Featured services</span>
            <Link to="/admin/services" className="studio-section-link-row">
              <span>Select and reorder services</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>

          <div className="nb-stack-2">
            <span className="nb-label">Featured programmes</span>
            <Link to="/admin/training" className="studio-section-link-row">
              <span>Select and reorder programmes</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>

          <div className="nb-stack-2">
            <span className="nb-label">Mission section</span>
            <Link to="/admin/content/about" className="studio-section-link-row">
              <span>Edit mission copy</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>

          <div className="nb-stack-2">
            <span className="nb-label">Footer and contact</span>
            <Link to="/admin/content/footer" className="studio-section-link-row">
              <span>Edit shared information</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>
        </div>

        <EditorPublishPanel
          statusBadge={draftBanner ? 'Draft changes' : 'Published'}
          onSaveDraft={handleSaveDraft}
          onPreview={() => navigate('/admin/preview/homepage/homepage')}
          onPublish={handlePublish}
          onRestore={handleRestore}
          coverImage={values.coverImage}
          coverAlt={values.coverAlt}
          onCoverChange={(url) => update('coverImage', url)}
          onCoverAltChange={(alt) => update('coverAlt', alt)}
        />
      </div>
    </div>
  )
}
