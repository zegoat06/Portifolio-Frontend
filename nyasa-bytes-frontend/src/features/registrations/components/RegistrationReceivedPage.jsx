import { Link, useParams } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function RegistrationReceivedPage() {
  const { slug } = useParams()
  const { db } = useApp()
  const course = db.programmes.find((c) => c.slug === slug)

  return (
    <>
      <section className="pub-banner pub-banner--mint">
        <div className="nb-container">
          <span className="nb-eyebrow">Academy / Course registration</span>
          <h1 className="pub-banner__title">Registration received</h1>
          <p className="pub-banner__subtitle">
            Your request for {course?.title || 'the programme'} has been received.
          </p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <div className="pub-confirmation-grid">
            <div className="pub-callout-band pub-callout-band--mint" style={{ marginTop: 0 }}>
              <span className="nb-eyebrow" style={{ marginBottom: 0 }}>
                Registration submitted
              </span>
              <h2>Check your inbox</h2>
              <p>
                Look out for a confirmation with next steps. A registration request does not guarantee
                a place.
              </p>
              <Link to="/academy/catalogue" className="nb-btn nb-btn--primary" style={{ marginTop: 8 }}>
                <span>Browse courses</span>
                <ArrowRightIcon />
              </Link>
            </div>
            <aside className="pub-confirmation-aside">
              <h2>Prepare in the meantime</h2>
              <p>Explore the course catalogue and community workshops while your place is confirmed.</p>
              <Link to="/community" className="nb-link"><span>View community workshops</span><ArrowRightIcon /></Link>
              <Link to="/" className="nb-link"><span>Back to home</span><ArrowRightIcon /></Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
