import { Link, useLocation } from 'react-router-dom'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function EnquiryReceivedPage() {
  const { state } = useLocation()
  const title = state?.title || 'Enquiry received'
  const subtitle = state?.subtitle || 'Thank you for telling us about your project.'

  return (
    <>
      <section className="pub-banner pub-banner--mint">
        <div className="nb-container">
          <span className="nb-eyebrow">Contact / Project enquiry</span>
          <h1 className="pub-banner__title">{title}</h1>
          <p className="pub-banner__subtitle">{subtitle}</p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <div className="pub-confirmation-grid">
            <div className="pub-callout-band pub-callout-band--mint" style={{ marginTop: 0 }}>
              <span className="nb-eyebrow" style={{ marginBottom: 0 }}>
                Enquiry submitted
              </span>
              <h2>What happens next</h2>
              <p>
                We usually reply within 2 working days to the email address you provided.
              </p>
              <Link to="/projects/stockroom" className="nb-btn nb-btn--primary" style={{ marginTop: 8 }}>
                <span>Explore a case study</span>
                <ArrowRightIcon />
              </Link>
            </div>
            <aside className="pub-confirmation-aside">
              <h2>In the meantime</h2>
              <p>See how we approach software projects and find the right starting point.</p>
              <Link to="/solutions" className="nb-link"><span>Browse solutions</span><ArrowRightIcon /></Link>
              <Link to="/" className="nb-link"><span>Back to home</span><ArrowRightIcon /></Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
