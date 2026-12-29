import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { ApiError } from '../../../api/httpClient.js'
import { validateCourseRegistrationForm } from '../../../lib/validation.js'
import { usePageMeta } from '../../../hooks/usePageMeta.js'
import { FormField } from '../../../components/common/FormField.jsx'
import { Button } from '../../../components/common/Button.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'
import { RegistrationClosedPage } from './RegistrationClosedPage.jsx'

export function CourseRegistrationPage() {
  const { slug } = useParams()
  const { db, actions, consent } = useApp()
  const navigate = useNavigate()
  const errorSummaryRef = useRef(null)
  const course = db.programmes.find((c) => c.slug === slug) || db.programmes[0]
  usePageMeta(
    course ? `Register · ${course.title}` : 'Course registration',
    'Submit your registration request for a Nyasa Bytes Academy programme.',
  )

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    experience: '',
    notes: '',
    consent: false,
    website: '', // SUB-05 honeypot
  })
  const [errors, setErrors] = useState({})
  const [formAlert, setFormAlert] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [closedFromApi, setClosedFromApi] = useState(false)

  if (!course) {
    return (
      <section className="pub-section">
        <div className="nb-container">
          <h1>Programme not found</h1>
          <Link to="/academy/catalogue" className="nb-link">Browse courses</Link>
        </div>
      </section>
    )
  }

  if (
    closedFromApi ||
    course.intakeStatus === 'Registration Closed' ||
    course.intakeStatus === 'Completed'
  ) {
    return <RegistrationClosedPage course={course} />
  }

  const hasErrors = Object.keys(errors).length > 0

  function update(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
    if (formAlert) setFormAlert('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = validateCourseRegistrationForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus())
      return
    }

    setSubmitting(true)
    setFormAlert('')
    try {
      const result = await actions.submitRegistration({
        title: course.title,
        slug: course.slug,
        type: 'Course registration',
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        experience: values.experience || 'Complete beginner',
        goals: values.notes.trim(),
        consentAccepted: values.consent,
        consentVersion: consent.version,
        website: values.website,
      })

      navigate(`/academy/catalogue/${course.slug}/registered`, {
        state: { message: result?.message },
      })
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === 'REGISTRATION_CLOSED') {
          setClosedFromApi(true)
          return
        }
        const fieldErrs = err.toFieldErrors()
        if (Object.keys(fieldErrs).length > 0) setErrors(fieldErrs)
        setFormAlert(err.detail)
      } else {
        setFormAlert('Could not submit your registration. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <section className="pub-banner pub-banner--mint">
        <div className="nb-container">
          <span className="nb-eyebrow">Academy / Course registration</span>
          <h1 className="pub-banner__title">Register for the course</h1>
          <p className="pub-banner__subtitle">
            {hasErrors
              ? 'Check your email address before submitting your registration.'
              : `${course.title} · Current intake`}
          </p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container pub-detail-grid">
          <form className="nb-card nb-stack-4" onSubmit={handleSubmit} noValidate>
            <div>
              <h2 style={{ fontSize: 28, marginBottom: 4 }}>Your details</h2>
              <p style={{ fontSize: 13, color: 'var(--nb-text-subtle)' }}>
                Fields marked * are required.
              </p>
            </div>

            {(formAlert || hasErrors) && (
              <div
                ref={errorSummaryRef}
                tabIndex={-1}
                className="nb-alert nb-alert--error"
                role="alert"
              >
                {formAlert || 'Check the highlighted fields before submitting your registration.'}
              </div>
            )}

            <div className="nb-honeypot" aria-hidden="true">
              <label htmlFor="reg-website">Leave this field blank</label>
              <input
                id="reg-website"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={(e) => update('website', e.target.value)}
              />
            </div>

            <div className="nb-form-grid">
              <FormField id="reg-name" label="Full name" required error={errors.fullName}>
                <input
                  id="reg-name"
                  className={`nb-input${errors.fullName ? ' nb-input--error' : ''}`}
                  value={values.fullName}
                  maxLength={120}
                  onChange={(e) => update('fullName', e.target.value)}
                  placeholder="Your full name"
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'reg-name-error' : undefined}
                />
              </FormField>

              <FormField id="reg-email" label="Email address" required error={errors.email}>
                <input
                  id="reg-email"
                  type="email"
                  className={`nb-input${errors.email ? ' nb-input--error' : ''}`}
                  value={values.email}
                  maxLength={254}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'reg-email-error' : undefined}
                />
              </FormField>
            </div>

            <FormField id="reg-exp" label="Current experience">
              <select
                id="reg-exp"
                className="nb-select"
                value={values.experience}
                onChange={(e) => update('experience', e.target.value)}
              >
                <option value="">Select your experience level</option>
                <option value="Complete beginner">Complete beginner</option>
                <option value="Some self-study">Some self-study</option>
                <option value="Building small projects">Building small projects</option>
                <option value="Working in tech">Working in tech</option>
              </select>
            </FormField>

            <FormField id="reg-notes" label="What would you like to learn?">
              <textarea
                id="reg-notes"
                className="nb-textarea"
                value={values.notes}
                maxLength={2000}
                onChange={(e) => update('notes', e.target.value)}
                placeholder="Optional notes for the Academy team"
              />
            </FormField>

            <div>
              <label className="nb-checkbox-label">
                <input
                  type="checkbox"
                  checked={values.consent}
                  onChange={(e) => update('consent', e.target.checked)}
                />
                <span>{consent.wording || 'I agree to be contacted about this registration.'}</span>
              </label>
              {errors.consent && (
                <div className="nb-field-error" style={{ marginTop: 4 }} role="alert">
                  {errors.consent}
                </div>
              )}
            </div>

            <div>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit registration'}
              </Button>
            </div>
          </form>

          <aside className="nb-card nb-card--mint pub-aside-card nb-stack-4" style={{ alignItems: 'flex-start' }}>
            <h2 style={{ fontSize: 22 }}>Course information</h2>
            <p style={{ fontSize: 14, color: 'var(--nb-text-muted)' }}>
              {course.title} · {course.duration} · {course.format}. This is a sample intake.
            </p>
            <Link to={`/academy/catalogue/${course.slug}`} className="nb-btn nb-btn--secondary">
              <span>Back to course details</span>
              <ArrowRightIcon />
            </Link>
          </aside>
        </div>
      </section>
    </>
  )
}
