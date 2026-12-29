import { useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { ApiError } from '../../../api/httpClient.js'
import { ENQUIRY_LABEL_TO_ENUM } from '../../../lib/formatters.js'
import { validateContactForm } from '../../../lib/validation.js'
import { usePageMeta } from '../../../hooks/usePageMeta.js'
import { FormField } from '../../../components/common/FormField.jsx'
import { Button } from '../../../components/common/Button.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

const TOPICS = [
  'General enquiry',
  'Software project',
  'Training',
  'Workshop',
  'Collaboration',
]

export function ContactPage() {
  usePageMeta('Contact', 'Contact Nyasa Bytes for software projects, Academy training, workshops or collaborations.')
  const [searchParams] = useSearchParams()
  const initialTopic = TOPICS.includes(searchParams.get('topic'))
    ? searchParams.get('topic')
    : 'General enquiry'
  const initialSubject = searchParams.get('subject') || ''

  const { actions, consent } = useApp()
  const navigate = useNavigate()
  const errorSummaryRef = useRef(null)

  const [values, setValues] = useState({
    topic: initialTopic,
    fullName: '',
    email: '',
    message: initialSubject ? `Enquiry about: ${initialSubject}\n\n` : '',
    consent: false,
    website: '', // SUB-05 honeypot
  })
  const [errors, setErrors] = useState({})
  const [formAlert, setFormAlert] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
    if (formAlert) setFormAlert('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = validateContactForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus())
      return
    }

    setSubmitting(true)
    setFormAlert('')
    try {
      await actions.submitEnquiry({
        type: ENQUIRY_LABEL_TO_ENUM[values.topic] || 'GENERAL',
        subject: initialSubject || values.topic,
        name: values.fullName.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
        consentAccepted: values.consent,
        consentVersion: consent.version,
        website: values.website,
      })
      navigate('/contact/project-enquiry/received', {
        state: {
          kind: 'contact',
          title: 'Message received',
          subtitle: 'Thank you for getting in touch with Nyasa Bytes.',
        },
      })
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldErrs = err.toFieldErrors()
        if (Object.keys(fieldErrs).length > 0) setErrors(fieldErrs)
        setFormAlert(err.detail)
      } else {
        setFormAlert('Could not send your message. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <section className="pub-banner">
        <div className="nb-container">
          <span className="nb-eyebrow">Contact</span>
          <h1 className="pub-banner__title">Contact Nyasa Bytes</h1>
          <p className="pub-banner__subtitle">
            Choose a topic so your message reaches the right team.
          </p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container pub-detail-grid">
          <form className="nb-card nb-stack-4" onSubmit={handleSubmit} noValidate>
            <div>
              <h2 style={{ fontSize: 28, marginBottom: 4 }}>Send a message</h2>
              <p style={{ fontSize: 13, color: 'var(--nb-text-subtle)' }}>
                Fields marked * are required.
              </p>
            </div>

            {(formAlert || Object.keys(errors).length > 0) && (
              <div
                ref={errorSummaryRef}
                tabIndex={-1}
                className="nb-alert nb-alert--error"
                role="alert"
              >
                {formAlert || 'Check the highlighted fields before sending your message.'}
              </div>
            )}

            <div className="nb-honeypot" aria-hidden="true">
              <label htmlFor="contact-website">Leave this field blank</label>
              <input
                id="contact-website"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={(e) => update('website', e.target.value)}
              />
            </div>

            <FormField id="contact-topic" label="Enquiry topic" required>
              <select
                id="contact-topic"
                className="nb-select"
                value={values.topic}
                onChange={(e) => update('topic', e.target.value)}
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </FormField>

            <div className="nb-form-grid">
              <FormField id="contact-name" label="Full name" required error={errors.fullName}>
                <input
                  id="contact-name"
                  className={`nb-input${errors.fullName ? ' nb-input--error' : ''}`}
                  value={values.fullName}
                  maxLength={120}
                  onChange={(e) => update('fullName', e.target.value)}
                  placeholder="Your full name"
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'contact-name-error' : undefined}
                />
              </FormField>

              <FormField id="contact-email" label="Email address" required error={errors.email}>
                <input
                  id="contact-email"
                  type="email"
                  className={`nb-input${errors.email ? ' nb-input--error' : ''}`}
                  value={values.email}
                  maxLength={254}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                />
              </FormField>
            </div>

            <FormField id="contact-message" label="Message" required error={errors.message}>
              <textarea
                id="contact-message"
                className={`nb-textarea${errors.message ? ' nb-textarea--error' : ''}`}
                value={values.message}
                maxLength={5000}
                onChange={(e) => update('message', e.target.value)}
                placeholder="Tell us how we can help."
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'contact-message-error' : undefined}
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
                {submitting ? 'Sending...' : 'Send message'}
              </Button>
            </div>
          </form>

          <aside className="nb-card nb-card--mint pub-aside-card nb-stack-4" style={{ alignItems: 'flex-start' }}>
            <h2 style={{ fontSize: 22 }}>Choose the right team</h2>
            <p style={{ fontSize: 14, color: 'var(--nb-text-muted)' }}>
              Use the topic field for training, workshop or collaboration enquiries.
            </p>
            <Link to="/contact/project-enquiry" className="nb-btn nb-btn--secondary">
              <span>Start a software project</span>
              <ArrowRightIcon />
            </Link>
            <p style={{ fontSize: 13, color: 'var(--nb-text-muted)' }}>
              Direct contact and social profiles will be added once confirmed.
            </p>
            <div style={{ fontSize: 13 }}>
              <strong style={{ color: 'var(--nb-teal)', display: 'block', marginBottom: 4 }}>
                Enquiry topics
              </strong>
              <span style={{ color: 'var(--nb-navy)' }}>
                General enquiry · Software project · Training · Workshop · Collaboration
              </span>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
