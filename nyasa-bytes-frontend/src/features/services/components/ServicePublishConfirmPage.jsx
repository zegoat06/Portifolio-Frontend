import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { Button } from '../../../components/common/Button.jsx'
import { CheckIcon } from '../../../components/common/Icons.jsx'
import { useState } from 'react'

export function ServicePublishConfirmPage() {
  const { id } = useParams()
  const { db, actions, notify } = useApp()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const service = db.services.find((s) => s.id === id)

  if (!service) {
    return (
      <div className="nb-card">
        <h1>Service not found</h1>
        <Link to="/admin/services" className="nb-link">Back to services</Link>
      </div>
    )
  }

  async function handleConfirm() {
    if (submitting) return
    setSubmitting(true)
    try {
      await actions.publishService(
        { ...service, visibility: 'Published', draftSaved: false },
        { activityLabel: 'Published' },
      )
      notify({ title: 'Service published', description: `${service.title} is now live.` })
      navigate(`/admin/services/${service.id}/published`)
    } catch (err) {
      notify({ title: 'Could not publish', description: err.detail || err.message || 'Try again.', tone: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="nb-stack-6">
      <div className="studio-page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Publish service</h1>
          <p>Review the changes before updating the public website.</p>
        </div>
      </div>

      <section className="nb-card">
        <h2 style={{ fontSize: 22 }}>Ready to go live</h2>
        <ul className="studio-checklist">
          <li>
            <CheckIcon /> <span>Title and short description are present</span>
          </li>
          <li>
            <CheckIcon /> <span>The website URL (/{service.slug}) is valid</span>
          </li>
          <li>
            <CheckIcon /> <span>An enquiry button (&ldquo;{service.ctaLabel || 'Request a quote'}&rdquo;) is configured</span>
          </li>
        </ul>
      </section>

      <section className="nb-card nb-stack-4">
        <h2 style={{ fontSize: 24 }}>Publish {service.title}?</h2>
        <p style={{ color: 'var(--nb-text-muted)' }}>
          These changes will appear on the public Solutions page immediately. You can unpublish or
          archive the service later.
        </p>
        <div className="nb-row">
          <Link to={`/admin/services/${service.id}/edit`} className="nb-btn nb-btn--secondary">
            Cancel
          </Link>
          <Button variant="primary" onClick={handleConfirm} disabled={submitting}>
            {submitting ? 'Publishing...' : 'Publish service'}
          </Button>
        </div>
      </section>
    </div>
  )
}
