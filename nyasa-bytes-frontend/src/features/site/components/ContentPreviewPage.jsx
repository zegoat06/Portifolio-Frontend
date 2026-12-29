import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { Logo } from '../../../components/common/Logo.jsx'
import { Button } from '../../../components/common/Button.jsx'
import { ArrowUpRightIcon } from '../../../components/common/Icons.jsx'

export function ContentPreviewPage() {
  const { type, id } = useParams()
  const navigate = useNavigate()
  const { db, actions, notify } = useApp()

  let title = 'Content preview'
  let subtitle = ''
  let eyebrow = 'Solutions'
  let body = ''
  let ctaLabel = 'Request a quote'
  let backUrl = '/admin'
  let onPublish = () => navigate('/admin')

  if (type === 'service') {
    const svc = db.services.find((s) => s.id === id) || db.services[0]
    title = svc.title
    subtitle = svc.shortDescription
    eyebrow = `Solutions / ${svc.title}`
    body = svc.detailedExplanation || svc.shortDescription
    ctaLabel = svc.ctaLabel || 'Request a quote'
    backUrl = `/admin/services/${svc.id}/edit`
    onPublish = () => navigate(`/admin/services/${svc.id}/publish`)
  } else if (type === 'course') {
    const crs = db.programmes.find((c) => c.id === id) || db.programmes[0]
    title = crs.title
    subtitle = crs.shortDescription
    eyebrow = `Academy / ${crs.title}`
    body = crs.courseDescription || crs.shortDescription
    ctaLabel = 'Register for this course'
    backUrl = `/admin/training/${crs.id}/edit`
    onPublish = () => {
      actions.saveCourse({ ...crs, visibility: 'Published', draftSaved: false }, { activityLabel: 'Published' })
      notify({ title: 'Course published', description: `${crs.title} is live.` })
      navigate('/admin/training')
    }
  } else if (type === 'homepage') {
    const home = db.pages.find((p) => p.slug === 'homepage')
    title = home.heroHeadline
    subtitle = home.heroSupportingCopy
    eyebrow = 'Nyasa Bytes / Homepage'
    body = home.missionCopy
    ctaLabel = home.primaryActionLabel || 'Explore Our Solutions'
    backUrl = '/admin/content/homepage'
    onPublish = () => {
      actions.updatePage(home.id, { visibility: 'Published', draftSaved: false }, { activityLabel: 'Published' })
      notify({ title: 'Homepage published' })
      navigate('/admin/content/homepage')
    }
  }

  return (
    <div>
      <div className="studio-page-header">
        <div>
          <span className="nb-eyebrow">Content studio</span>
          <h1>Content preview</h1>
          <p>See how this draft will look on the website before publishing.</p>
        </div>
      </div>

      <div className="studio-preview-banner">
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--nb-teal-dark)' }}>
          PREVIEW ONLY / Unpublished draft
        </span>
        <div className="nb-row">
          <Link to={backUrl} className="nb-btn nb-btn--secondary nb-btn--sm">
            Back to editor
          </Link>
          <Button variant="primary" size="sm" onClick={onPublish}>
            Publish changes
          </Button>
        </div>
      </div>

      <div className="studio-preview-frame">
        <div className="studio-preview-frame__nav">
          <Logo size={26} />
          <span style={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
            Home / {eyebrow}
          </span>
        </div>
        <div className="studio-preview-frame__hero">
          <span className="nb-eyebrow nb-eyebrow--light">{eyebrow}</span>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <div className="studio-preview-frame__body nb-stack-4" style={{ alignItems: 'flex-start' }}>
          <h3 style={{ fontSize: 22 }}>What you can expect</h3>
          <p style={{ color: 'var(--nb-text-muted)', maxWidth: 680 }}>{body}</p>
          <span className="nb-btn nb-btn--primary">
            <span>{ctaLabel}</span>
            <ArrowUpRightIcon />
          </span>
        </div>
      </div>
    </div>
  )
}
