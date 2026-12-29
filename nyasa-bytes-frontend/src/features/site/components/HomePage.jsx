import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { usePageMeta } from '../../../hooks/usePageMeta.js'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { ArrowRightIcon, ArrowUpRightIcon } from '../../../components/common/Icons.jsx'

const deliverySteps = [
  { num: '01', title: 'Understand', desc: "Learn what's not working and who it affects." },
  { num: '02', title: 'Plan', desc: 'Agree on priorities, scope and a delivery plan.' },
  { num: '03', title: 'Build', desc: 'Design and develop in visible, reviewable steps.' },
  { num: '04', title: 'Refine', desc: 'Test with real scenarios and make improvements.' },
  { num: '05', title: 'Support', desc: 'Hand over clearly and plan ongoing support.' },
]

export function HomePage() {
  usePageMeta('', 'Custom software solutions, practical technology education, and community programmes from Nyasa Bytes.')
  const { db } = useApp()
  const home = db.pages.find((p) => p.slug === 'homepage') || {}
  const publishedServices = db.services.filter((s) => s.visibility === 'Published').slice(0, 3)
  const publishedCourses = db.programmes.filter((c) => c.visibility === 'Published')
  const featuredCourse = publishedCourses.find((c) => c.featured) || publishedCourses[0]
  const secondaryCourses = publishedCourses
    .filter((c) => c.id !== featuredCourse?.id)
    .slice(0, 2)
  const featuredProject =
    db.projects.find((p) => p.slug === 'stockroom' && p.visibility === 'Published') ||
    db.projects.find((p) => p.visibility === 'Published') ||
    db.projects[0]
  const nextIntake = db.programmes.find(
    (course) => course.visibility === 'Published' && course.intakeStatus === 'Open for Registration',
  )
  const nextEvent = db.events.find((event) => event.status === 'Upcoming')

  const headline = home.heroHeadline || 'Building Technology. Empowering People.'
  const parts = headline.split('. ')
  const hasTwoParts = parts.length >= 2

  return (
    <>
      {/* Hero */}
      <section className="pub-hero">
        <div className="nb-container pub-hero__grid">
          <div>
            <span className="nb-eyebrow">Nyasa Bytes / Software &amp; Education</span>
            <h1 className="pub-hero__title">
              {hasTwoParts ? (
                <>
                  {parts[0]}.
                  <br />
                  <span className="pub-hero__title-accent">{parts.slice(1).join('. ')}</span>
                </>
              ) : (
                headline
              )}
            </h1>
          </div>

          <div className="pub-hero__aside">
            <p className="pub-hero__lead">{home.heroSupportingCopy}</p>
            <div className="pub-hero__actions">
              <Link to={home.primaryActionTarget || '/solutions'} className="nb-btn nb-btn--primary">
                <span>{home.primaryActionLabel || 'Explore Our Solutions'}</span>
                <ArrowRightIcon />
              </Link>
              <Link to={home.secondaryActionTarget || '/academy'} className="nb-btn nb-btn--secondary">
                <span>{home.secondaryActionLabel || 'Discover the Academy'}</span>
                <ArrowRightIcon />
              </Link>
            </div>
            {(nextIntake || nextEvent) && (
              <div className="pub-hero__status" aria-label="Next upcoming activity">
                <span className="pub-hero__status-dot" aria-hidden="true" />
                <div>
                  <span className="pub-hero__status-label">Next up</span>
                  <strong>
                    {nextIntake ? `Academy: ${nextIntake.title}` : nextEvent?.title}
                  </strong>
                  <span>
                    {nextIntake?.startDate || nextEvent?.shortDate || 'Date to be confirmed'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* What Nyasa Bytes does */}
      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <h2 className="pub-section__title">What Nyasa Bytes does</h2>
          <div className="pub-dual-grid">
            <article className="pub-editorial-item">
              <span className="nb-eyebrow nb-eyebrow--muted" style={{ marginBottom: 0 }}>
                01 / For organisations
              </span>
              <h3>Software Solutions</h3>
              <p>
                Turn a real business problem into dependable software, from your first website to a
                tailored platform.
              </p>
              <Link to="/solutions" className="nb-btn nb-btn--secondary">
                <span>Explore Services</span>
                <ArrowRightIcon />
              </Link>
            </article>

            <article className="pub-editorial-item">
              <span className="nb-eyebrow nb-eyebrow--muted" style={{ marginBottom: 0 }}>
                02 / For learners
              </span>
              <h3>Technology Education</h3>
              <p>
                Learn by building. Develop practical skills through guided courses, workshops and
                mentorship.
              </p>
              <Link to="/academy" className="nb-btn nb-btn--secondary">
                <span>Explore Training</span>
                <ArrowRightIcon />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* Find the right service */}
      <section className="pub-section pub-section--warm">
        <div className="nb-container pub-services-split">
          <div className="nb-stack-4" style={{ alignItems: 'flex-start' }}>
            <h2 className="pub-section__title" style={{ marginBottom: 0 }}>
              Find the right service
            </h2>
            <p style={{ color: 'var(--nb-text-muted)' }}>
              Websites, internal tools and product design, built around how people actually work.
            </p>
            <Link to="/solutions" className="nb-btn nb-btn--secondary">
              <span>View all solutions</span>
              <ArrowRightIcon />
            </Link>
          </div>

          <div>
            {publishedServices.map((service) => (
              <article key={service.id} className="pub-service-row">
                <span className="nb-eyebrow nb-eyebrow--muted" style={{ marginBottom: 4 }}>
                  {service.order} / {service.category}
                </span>
                <h3>{service.title}</h3>
                <p>{service.shortDescription}</p>
                <Link to={`/solutions/${service.slug}`} className="nb-link">
                  <span>{service.linkText || 'View service'}</span>
                  <ArrowRightIcon />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Academy programmes */}
      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <h2 className="pub-section__title">Upcoming Academy programmes</h2>
          <p className="pub-section__lead" style={{ marginBottom: 16 }}>
            Dates and registration details are subject to change.
          </p>

          <div className="pub-academy-bento">
            {featuredCourse && (
              <article className="pub-featured-course">
                <StatusBadge label={featuredCourse.intakeStatus} />
                <h3>{featuredCourse.title}</h3>
                <p style={{ color: 'var(--nb-text-muted)' }}>{featuredCourse.shortDescription}</p>
                <span className="pub-course-meta">
                  {featuredCourse.duration} · {featuredCourse.format}
                </span>
                <Link to={`/academy/catalogue/${featuredCourse.slug}`} className="nb-link">
                  <span>View programme</span>
                  <ArrowRightIcon />
                </Link>
              </article>
            )}

            <div className="pub-course-stack">
              {secondaryCourses.map((course) => (
                <article key={course.id} className="pub-course-mini">
                  <StatusBadge label={course.intakeStatus} />
                  <h3>{course.title}</h3>
                  <p style={{ color: 'var(--nb-text-muted)', fontSize: 14 }}>
                    {course.shortDescription}
                  </p>
                  <span className="pub-course-meta">
                    {course.duration} · {course.format}
                  </span>
                  <Link to={`/academy/catalogue/${course.slug}`} className="nb-link">
                    <span>View programme</span>
                    <ArrowRightIcon />
                  </Link>
                </article>
              ))}
            </div>
          </div>

          <Link to="/academy/catalogue" className="nb-btn nb-btn--secondary">
            <span>Browse the course catalogue</span>
            <ArrowRightIcon />
          </Link>
        </div>
      </section>

      {/* Stockroom illustrative case study */}
      {featuredProject && (
        <section className="pub-section pub-section--warm">
          <div className="nb-container">
            <h2 className="pub-section__title">An inventory tool, from problem to prototype</h2>
            <p className="pub-section__lead" style={{ marginBottom: 24 }}>
              Illustrative case study. Not client work.
            </p>

            <div className="pub-case-grid">
              <div className="pub-stockroom-card">
                <span className="nb-eyebrow nb-eyebrow--light" style={{ marginBottom: 6 }}>
                  Example project / {featuredProject.category}
                </span>
                <h3 style={{ color: '#fff', fontSize: 32 }}>{featuredProject.name}</h3>
                <div className="pub-stockroom-card__inner">
                  <div className="pub-stockroom-toolbar">
                    <span>Inventory overview</span>
                    <span className="pub-stockroom-live"><i /> Live</span>
                  </div>
                  <div className="pub-stockroom-table" role="table" aria-label="Inventory snapshot">
                    <div className="pub-stockroom-table__head" role="row">
                      <span role="columnheader">Item</span>
                      <span role="columnheader">Qty</span>
                      <span role="columnheader">Status</span>
                    </div>
                  {(featuredProject.snapshotRows || []).slice(0, 2).map((row) => (
                    <div key={row.item} className="pub-stockroom-row" role="row">
                      <span role="cell">{row.item}</span>
                      <span role="cell" className="pub-stockroom-qty">{row.qty || '—'}</span>
                      <span role="cell" className={`pub-stockroom-status pub-stockroom-status--${row.status === 'Reorder' ? 'warning' : 'good'}`}>
                        {row.status}
                      </span>
                    </div>
                  ))}
                  </div>
                  <div className="pub-stockroom-progress">
                    <span>Stock health</span>
                    <div><i /></div>
                    <strong>82%</strong>
                  </div>
                </div>
              </div>

              <div className="nb-stack-4" style={{ alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: 28 }}>A clearer way to track inventory.</h3>
                <p style={{ color: 'var(--nb-text-muted)' }}>
                  Problem: {featuredProject.problem} Concept: {featuredProject.solution}
                </p>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--nb-teal)' }}>
                  Example stack: {featuredProject.technologies}
                </span>
                <Link to={`/projects/${featuredProject.slug}`} className="nb-btn nb-btn--secondary">
                  <span>View example case study</span>
                  <ArrowRightIcon />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* How we deliver a project */}
      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <h2 className="pub-section__title">How we deliver a project</h2>
          <div className="pub-process-grid">
            {deliverySteps.map((step) => (
              <div key={step.num} className="pub-process-step">
                <div className="pub-process-step__num">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Navy mission band */}
      <section className="pub-section pub-section--navy">
        <div className="nb-container nb-stack-4" style={{ alignItems: 'flex-start' }}>
          <h2 className="pub-section__title" style={{ maxWidth: 620 }}>
            {home.missionHeading || 'Why software and education belong together'}
          </h2>
          <p style={{ maxWidth: 640, fontSize: 16 }}>
            {home.missionCopy ||
              "We build useful software and help more people gain the confidence to create with it. That's why learning, mentorship and community belong alongside our software work."}
          </p>
          <Link to="/about" className="nb-btn nb-btn--secondary" style={{ marginTop: 8 }}>
            <span>Meet Nyasa Bytes</span>
            <ArrowRightIcon />
          </Link>
        </div>
      </section>

      {/* Work with Nyasa Bytes */}
      <section className="pub-section pub-section--white">
        <div className="nb-container nb-stack-4" style={{ alignItems: 'flex-start' }}>
          <h2 className="pub-section__title" style={{ marginBottom: 0 }}>
            {home.ctaHeading || 'Work with Nyasa Bytes'}
          </h2>
          <p style={{ color: 'var(--nb-text-muted)' }}>
            {home.ctaCopy ||
              'Tell us about a software project, find your next course or start a conversation about working together.'}
          </p>
          <div className="nb-row" style={{ marginTop: 8 }}>
            <Link to="/contact/project-enquiry" className="nb-btn nb-btn--primary">
              <span>Start a software project</span>
              <ArrowUpRightIcon />
            </Link>
            <Link to="/academy/catalogue" className="nb-btn nb-btn--secondary">
              <span>Find a programme</span>
              <ArrowRightIcon />
            </Link>
            <Link to="/contact?topic=Collaboration" className="nb-btn nb-btn--secondary">
              <span>Discuss a partnership</span>
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
