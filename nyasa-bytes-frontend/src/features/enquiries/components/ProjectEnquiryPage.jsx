import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { ApiError } from '../../../api/httpClient.js'
import { validateProjectEnquiryForm } from '../../../lib/validation.js'
import { usePageMeta } from '../../../hooks/usePageMeta.js'
import { FormField } from '../../../components/common/FormField.jsx'
import { Button } from '../../../components/common/Button.jsx'

export function ProjectEnquiryPage() {
  usePageMeta('Project enquiry', 'Tell Nyasa Bytes about your software project, goals and timeframe.')
  const [searchParams] = useSearchParams()
  const { db, actions, consent } = useApp()
  const navigate = useNavigate()
  const errorSummaryRef = useRef(null)

  const serviceOptions = db.services

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    organisation: '',
    service: searchParams.get('service') || '',
    timeframe: '',
    budget: '',
    brief: '',
    consent: false,
    website: '', // SUB-05 honeypot
  })
  const [errors, setErrors] = useState({})
  const [formAlert, setFormAlert] = useState('')
  const [submitting, setSubmitting] = useState(false)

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
    const nextErrors = validateProjectEnquiryForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus())
      return
    }

    const matchedService = serviceOptions.find((s) => s.title === values.service)
    setSubmitting(true)
    setFormAlert('')
    try {
      await actions.submitEnquiry({
        type: 'SOFTWARE_PROJECT',
        subject: values.service ? `${values.service} enquiry` : 'Project enquiry',
        name: values.fullName.trim(),
        email: values.email.trim(),
        organisation: values.organisation.trim() || undefined,
        service: values.service,
        serviceId: matchedService?.id || undefined,
        timeframe: values.timeframe || undefined,
        budgetRange: values.budget || undefined,
        message: values.brief.trim(),
        consentAccepted: values.consent,
        consentVersion: consent.version,
        website: values.website,
      })

      navigate('/contact/project-enquiry/received')
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldErrs = err.toFieldErrors()
        if (Object.keys(fieldErrs).length > 0) setErrors(fieldErrs)
        setFormAlert(err.detail)
      } else {
        setFormAlert('Could not submit your project enquiry. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <section className="pub-banner pub-banner--mint">
        <div className="nb-container">
          <span className="nb-eyebrow">Contact / Project enquiry</span>
          <h1 className="pub-banner__title">Tell us about your project.</h1>
          <p className="pub-banner__subtitle">
            {hasErrors
              ? 'Review the highlighted field before sending your enquiry.'
              : 'Describe the problem you want to solve. Early ideas are welcome.'}
          </p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container pub-detail-grid">
          <form className="nb-card nb-stack-4" onSubmit={handleSubmit} noValidate>
            <div>
              <h2 style={{ fontSize: 28, marginBottom: 4 }}>Project enquiry</h2>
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
                {formAlert ||
                  (errors.email
                    ? 'Check your email address before submitting.'
                    : 'Please review the highlighted fields before submitting.')}
              </div>
            )}

            <div className="nb-honeypot" aria-hidden="true">
              <label htmlFor="proj-website">Leave this field blank</label>
              <input
                id="proj-website"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={(e) => update('website', e.target.value)}
              />
            </div>

            <div className="nb-form-grid">
              <FormField id="proj-name" label="Full name" required error={errors.fullName}>
                <input
                  id="proj-name"
                  className={`nb-input${errors.fullName ? ' nb-input--error' : ''}`}
                  value={values.fullName}
                  maxLength={120}
                  onChange={(e) => update('fullName', e.target.value)}
                  placeholder="Your full name"
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'proj-name-error' : undefined}
                />
              </FormField>

              <FormField id="proj-email" label="Email address" required error={errors.email}>
                <input
                  id="proj-email"
                  type="email"
                  className={`nb-input${errors.email ? ' nb-input--error' : ''}`}
                  value={values.email}
                  maxLength={254}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'proj-email-error' : undefined}
                />
              </FormField>
            </div>

            <FormField id="proj-org" label="Organisation">
              <input
                id="proj-org"
                className="nb-input"
                value={values.organisation}
                maxLength={160}
                onChange={(e) => update('organisation', e.target.value)}
                placeholder="Organisation name, if applicable"
              />
            </FormField>

            <FormField id="proj-service" label="Service you need">
              <select
                id="proj-service"
                className="nb-select"
                value={values.service}
                onChange={(e) => update('service', e.target.value)}
              >
                <option value="">Select a service</option>
                {serviceOptions.map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.title}
                  </option>
                ))}
              </select>
            </FormField>

            <div className="nb-form-grid">
              <FormField id="proj-timeframe" label="Target timeframe">
                <select
                  id="proj-timeframe"
                  className="nb-select"
                  value={values.timeframe}
                  onChange={(e) => update('timeframe', e.target.value)}
                >
                  <option value="">Select a timeframe</option>
                  <option value="Within 1 month">Within 1 month</option>
                  <option value="1–3 months">1–3 months</option>
                  <option value="3–6 months">3–6 months</option>
                  <option value="Flexible / exploring">Flexible / exploring</option>
                </select>
              </FormField>

              <FormField id="proj-budget" label="Budget range">
                <select
                  id="proj-budget"
                  className="nb-select"
                  value={values.budget}
                  onChange={(e) => update('budget', e.target.value)}
                >
                  <option value="">Select a range</option>
                  <option value="Starter website / prototype">Starter website / prototype</option>
                  <option value="Mid-range project">Mid-range project</option>
                  <option value="Multi-phase platform">Multi-phase platform</option>
                  <option value="Not sure yet">Not sure yet</option>
                </select>
              </FormField>
            </div>

            <FormField id="proj-brief" label="Project brief" required error={errors.brief}>
              <textarea
                id="proj-brief"
                className={`nb-textarea${errors.brief ? ' nb-textarea--error' : ''}`}
                value={values.brief}
                maxLength={5000}
                onChange={(e) => update('brief', e.target.value)}
                placeholder="What problem are you trying to solve?"
                aria-invalid={Boolean(errors.brief)}
                aria-describedby={errors.brief ? 'proj-brief-error' : undefined}
              />
            </FormField>

            <div>
              <label className="nb-checkbox-label">
                <input
                  type="checkbox"
                  checked={values.consent}
                  onChange={(e) => update('consent', e.target.checked)}
                />
                <span>{consent.wording || 'I agree to be contacted about this enquiry.'}</span>
              </label>
              {errors.consent && (
                <div className="nb-field-error" style={{ marginTop: 4 }} role="alert">
                  {errors.consent}
                </div>
              )}
            </div>

            <div>
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send project enquiry'}
              </Button>
            </div>
          </form>

          <aside className="nb-card nb-card--mint pub-aside-card nb-stack-2">
            <h2 style={{ fontSize: 22 }}>What happens next</h2>
            <p style={{ fontSize: 14, color: 'var(--nb-text-muted)' }}>
              We&apos;ll review your brief and discuss scope, timing and next steps with you.
            </p>
          </aside>
        </div>
      </section>
    </>
  )
}
