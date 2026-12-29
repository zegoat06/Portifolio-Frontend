import { Link } from 'react-router-dom'
import { StatusBadge } from '../../../components/common/StatusBadge.jsx'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function RegistrationClosedPage({ course }) {
  return (
    <>
      <section className="pub-banner pub-banner--mint">
        <div className="nb-container">
          <span className="nb-eyebrow">Academy / Course registration</span>
          <h1 className="pub-banner__title">Registration is closed</h1>
          <p className="pub-banner__subtitle">
            {course?.title || 'This programme'} is not accepting registrations for this intake.
          </p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <div className="pub-callout-band pub-callout-band--warning" style={{ marginTop: 0 }}>
            <StatusBadge label="Registration Closed" variant="error" />
            <h2>Find another programme</h2>
            <p>
              Browse courses with open registration or ask the Academy team about a future intake.
            </p>
            <Link to="/academy/catalogue" className="nb-btn nb-btn--primary" style={{ marginTop: 8 }}>
              <span>Browse courses</span>
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
