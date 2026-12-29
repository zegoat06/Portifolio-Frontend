import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { slugify } from '../../../lib/formatters.js'
import { validateCourseForm } from '../../../lib/validation.js'
import { FIELD_LIMITS } from '../../../lib/validation.js'
import { useUnsavedChanges } from '../../../hooks/useUnsavedChanges.js'
import { FormField } from '../../../components/common/FormField.jsx'
import { Button } from '../../../components/common/Button.jsx'
import { EditorPublishPanel } from '../../../components/studio/EditorPublishPanel.jsx'
import { RichTextMock } from '../../../components/studio/RichTextMock.jsx'

export function CourseEditorPage({ isNew = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { db, actions, notify, confirmAction } = useApp()

  const existing = !isNew ? db.programmes.find((p) => p.id === id) : null

  const [values, setValues] = useState(() =>
    existing
      ? {
          ...existing,
          learningOutcomesText: (existing.learningOutcomes || []).join('; '),
        }
      : {
          id: '',
          title: '',
          slug: '',
          topic: 'Web',
          format: 'Live online',
          level: 'Beginner',
          shortDescription: '',
          learningOutcomesText: '',
          courseDescription: '',
          curriculum: ['Introduction & setup', 'Hands-on project'],
          startDate: '',
          deadline: '',
          duration: '',
          fee: '',
          freeProgramme: false,
          instructor: '',
          prerequisites: '',
          paymentInstructions: '',
          faqs: '',
          intakeStatus: 'Coming Soon',
          visibility: 'Draft',
          coverImage: '',
          coverAlt: '',
        },
  )
  const [newSection, setNewSection] = useState('')
  const [errors, setErrors] = useState({})
  const [draftBanner, setDraftBanner] = useState(Boolean(existing?.draftSaved))
  const [dirty, setDirty] = useState(false)
  useUnsavedChanges(dirty)

  function update(field, value) {
    setDirty(true)
    setValues((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'title' && isNew && !prev.slug) next.slug = slugify(value)
      return next
    })
    if (errors[field]) setErrors((e) => ({ ...e, [field]: '' }))
  }

  function addCurriculumSection() {
    if (!newSection.trim()) return
    setValues((prev) => ({
      ...prev,
      curriculum: [...(prev.curriculum || []), newSection.trim()],
    }))
    setNewSection('')
  }

  function buildPayload(visibility) {
    return {
      ...values,
      learningOutcomes: String(values.learningOutcomesText || '')
        .split(';')
        .map((x) => x.trim())
        .filter(Boolean),
      visibility: visibility || values.visibility || 'Draft',
      draftSaved: visibility === 'Draft',
    }
  }

  async function handleSaveDraft() {
    const nextErrors = validateCourseForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return null
    const saved = await actions.saveCourse(buildPayload('Draft'), { activityLabel: 'Draft updated' })
    setValues((v) => ({ ...v, id: saved.id }))
    setDraftBanner(true)
    setDirty(false)
    notify({ title: 'Changes saved', description: 'Course draft saved successfully.' })
    return saved
  }

  async function handlePublish() {
    const nextErrors = validateCourseForm(values)
    if (values.intakeStatus === 'Open for Registration') {
      if (!values.startDate) nextErrors.startDate = 'Start date is required when registration is open.'
      if (!values.deadline) nextErrors.deadline = 'Registration deadline is required when registration is open.'
      if (values.startDate && values.deadline) {
        const start = new Date(values.startDate)
        const deadline = new Date(values.deadline)
        if (!Number.isNaN(start.getTime()) && !Number.isNaN(deadline.getTime()) && deadline >= start) {
          nextErrors.deadline = 'Registration deadline must be before the start date.'
        }
      }
      if (!values.freeProgramme && !String(values.fee || '').trim()) {
        nextErrors.fee = 'Add a fee or mark the programme as free.'
      }
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      notify({
        title: 'Could not publish',
        description: 'Complete the required course fields first.',
        tone: 'error',
      })
      return
    }
    await actions.publishCourse(buildPayload('Published'))
    setDirty(false)
    notify({ title: 'Course published', description: `${values.title} is live in the Academy catalogue.` })
    navigate('/admin/training')
  }

  function handleArchive() {
    if (!values.id && !existing) {
      navigate('/admin/training')
      return
    }
    confirmAction({
      title: 'Archive this course?',
      message: 'It will be removed from the public catalogue. You can restore it later.',
      confirmLabel: 'Archive course',
      onConfirm: () => {
        actions.archiveCourse(values.id || existing.id)
        notify({ title: 'Course archived', description: 'Removed from the public catalogue.' })
        navigate('/admin/training')
      },
    })
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>{isNew ? 'New course' : 'Edit course'}</h1>
          <p>
            {isNew
              ? 'Create a new Academy programme and intake schedule.'
              : `Update the ${values.title} programme and intake.`}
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
          <h2>Programme details</h2>

          <FormField id="crs-title" label="Title" required error={errors.title}>
            <input
              id="crs-title"
              className={`nb-input${errors.title ? ' nb-input--error' : ''}`}
              value={values.title}
              maxLength={FIELD_LIMITS.title}
              onChange={(e) => update('title', e.target.value)}
            />
          </FormField>

          <div className="nb-form-grid">
            <FormField id="crs-slug" label="URL slug" required error={errors.slug}>
              <input
                id="crs-slug"
                className={`nb-input${errors.slug ? ' nb-input--error' : ''}`}
                value={values.slug}
                maxLength={FIELD_LIMITS.slug}
                onChange={(e) => update('slug', e.target.value)}
              />
            </FormField>

            <FormField id="crs-format" label="Training format" required>
              <select
                id="crs-format"
                className="nb-select"
                value={values.format}
                onChange={(e) => update('format', e.target.value)}
              >
                <option value="Live online">Live online</option>
                <option value="Online workshop">Online workshop</option>
                <option value="Recorded">Recorded</option>
                <option value="In person">In person</option>
              </select>
            </FormField>
          </div>

          <FormField id="crs-short" label="Short description" required error={errors.shortDescription}>
            <input
              id="crs-short"
              className={`nb-input${errors.shortDescription ? ' nb-input--error' : ''}`}
              value={values.shortDescription}
              maxLength={FIELD_LIMITS.shortDescription}
              onChange={(e) => update('shortDescription', e.target.value)}
            />
          </FormField>

          <FormField id="crs-outcomes" label="Learning outcomes" help="Separate items with semicolons">
            <input
              id="crs-outcomes"
              className="nb-input"
              value={values.learningOutcomesText}
              onChange={(e) => update('learningOutcomesText', e.target.value)}
            />
          </FormField>

          <FormField id="crs-desc" label="Course description" required>
            <RichTextMock
              id="crs-desc"
              value={values.courseDescription}
              onChange={(v) => update('courseDescription', v)}
            />
          </FormField>

          <div style={{ borderTop: '1px solid var(--nb-divider)', paddingTop: 16 }} className="nb-stack-3">
            <h3 style={{ fontSize: 18 }}>Curriculum</h3>
            {(values.curriculum || []).map((item, idx) => (
              <div key={`${item}-${idx}`} className="nb-row-between" style={{ fontSize: 14 }}>
                <span>
                  <strong style={{ color: 'var(--nb-teal)', marginRight: 8 }}>
                    {String(idx + 1).padStart(2, '0')} ·
                  </strong>
                  {item}
                </span>
                <button
                  type="button"
                  className="nb-btn nb-btn--ghost nb-btn--sm"
                  onClick={() =>
                    setValues((prev) => ({
                      ...prev,
                      curriculum: prev.curriculum.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
            <div className="nb-row">
              <input
                className="nb-input"
                style={{ flex: 1, minWidth: 200 }}
                value={newSection}
                onChange={(e) => setNewSection(e.target.value)}
                placeholder="Add curriculum section title"
              />
              <Button variant="secondary" onClick={addCurriculumSection}>
                + Add curriculum section
              </Button>
            </div>
          </div>

          <div className="nb-form-grid">
            <FormField id="crs-start" label="Start date">
              <input
                id="crs-start"
                className="nb-input"
                value={values.startDate}
                onChange={(e) => update('startDate', e.target.value)}
                placeholder="15 February 2027"
              />
            </FormField>
            <FormField id="crs-deadline" label="Registration deadline">
              <input
                id="crs-deadline"
                className="nb-input"
                value={values.deadline}
                onChange={(e) => update('deadline', e.target.value)}
                placeholder="5 February 2027"
              />
            </FormField>
          </div>

          <div className="nb-form-grid">
            <FormField id="crs-duration" label="Duration" required error={errors.duration}>
              <input
                id="crs-duration"
                className={`nb-input${errors.duration ? ' nb-input--error' : ''}`}
                value={values.duration}
                maxLength={FIELD_LIMITS.duration}
                onChange={(e) => update('duration', e.target.value)}
                placeholder="6 weeks"
              />
            </FormField>
            <FormField id="crs-fee" label="Fee · MWK">
              <input
                id="crs-fee"
                className="nb-input"
                value={values.fee}
                maxLength={FIELD_LIMITS.fee}
                onChange={(e) => update('fee', e.target.value)}
                placeholder="75,000"
              />
            </FormField>
          </div>
          <label className="nb-checkbox-label">
            <input
              type="checkbox"
              checked={Boolean(values.freeProgramme)}
              onChange={(e) => update('freeProgramme', e.target.checked)}
            />
            <span>This programme is free</span>
          </label>

          <FormField id="crs-instructor" label="Instructor">
            <select
              id="crs-instructor"
              className="nb-select"
              value={values.instructor}
              onChange={(e) => update('instructor', e.target.value)}
            >
              <option value="">Assign an instructor</option>
              {db.instructors.map((ins) => (
                <option key={ins.id} value={ins.name}>{ins.name} · {ins.specialty}</option>
              ))}
            </select>
          </FormField>

          <FormField id="crs-prereq" label="Prerequisites and equipment">
            <input
              id="crs-prereq"
              className="nb-input"
              value={values.prerequisites}
              onChange={(e) => update('prerequisites', e.target.value)}
            />
          </FormField>

          <FormField id="crs-pay" label="Payment instructions">
            <input
              id="crs-pay"
              className="nb-input"
              value={values.paymentInstructions}
              onChange={(e) => update('paymentInstructions', e.target.value)}
            />
          </FormField>

          <FormField id="crs-faqs" label="FAQs">
            <textarea
              id="crs-faqs"
              className="nb-textarea"
              value={values.faqs}
              onChange={(e) => update('faqs', e.target.value)}
              placeholder="Common learner questions and answers"
            />
          </FormField>
        </div>

        <EditorPublishPanel
          statusBadge={values.visibility === 'Published' && !draftBanner ? 'Published' : 'Draft changes'}
          statusSelect={
            <FormField id="crs-intake-status" label="Registration status">
              <select
                id="crs-intake-status"
                className="nb-select"
                value={values.intakeStatus}
                onChange={(e) => update('intakeStatus', e.target.value)}
              >
                <option value="Open for Registration">Open for Registration</option>
                <option value="Coming Soon">Coming Soon</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Registration Closed">Registration Closed</option>
              </select>
            </FormField>
          }
          onSaveDraft={handleSaveDraft}
          onPreview={() => {
            const saved = handleSaveDraft()
            if (saved) navigate(`/admin/preview/course/${saved.id}`)
          }}
          onPublish={handlePublish}
          onArchive={handleArchive}
          archiveLabel="Archive course"
          coverImage={values.coverImage}
          coverAlt={values.coverAlt}
          onCoverChange={(url) => update('coverImage', url)}
          onCoverAltChange={(alt) => update('coverAlt', alt)}
        />
      </div>
    </div>
  )
}
