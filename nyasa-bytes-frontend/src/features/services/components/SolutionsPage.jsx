import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { ArrowRightIcon, ArrowUpRightIcon } from '../../../components/common/Icons.jsx'

export function SolutionsPage() {
  const { db } = useApp()
  const services = db.services.filter((s) => s.visibility === 'Published')

  return (
    <>
      <section className="pub-banner">
        <div className="nb-container">
          <h1 className="pub-banner__title">Software services</h1>
          <p className="pub-banner__subtitle">
            Websites, internal tools and digital services for organisations that need to build or
            improve a product.
          </p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <h2 className="pub-section__title" style={{ marginBottom: 28 }}>
            What we can help with
          </h2>

          <div className="pub-solutions-grid">
            {services.map((service) => (
              <article key={service.id} className="pub-solution-card">
                <span className="nb-eyebrow nb-eyebrow--muted" style={{ marginBottom: 0 }}>
                  {service.order} / {service.category}
                </span>
                <h3>{service.title}</h3>
                <p>{service.shortDescription}</p>
                <Link to={`/solutions/${service.slug}`} className="nb-link">
                  <span>{service.solutionsLinkText || `Explore ${service.title}`}</span>
                  <ArrowRightIcon />
                </Link>
              </article>
            ))}
          </div>

          <div className="pub-callout-band pub-callout-band--mint">
            <h3>Not sure where to start?</h3>
            <p>
              Tell us what you are trying to achieve. We&apos;ll help you identify a sensible
              starting point.
            </p>
            <Link to="/contact/project-enquiry" className="nb-btn nb-btn--primary">
              <span>Request a quote</span>
              <ArrowUpRightIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
