import { Link } from 'react-router-dom'
import { useApp } from '../../../app/useApp.js'
import { ArrowRightIcon } from '../../../components/common/Icons.jsx'

export function AboutPage() {
  const { db } = useApp()
  const about = db.pages.find((p) => p.slug === 'about') || {}

  const rows = [
    {
      title: 'Our vision',
      text: about.vision || 'A digital future more people can participate in and help shape.',
    },
    {
      title: 'Our mission',
      text:
        about.mission ||
        'Build software around real needs and equip people to create useful technology themselves.',
    },
    {
      title: 'What we value',
      text: about.values || 'Practicality, continuous learning, reliability and community participation.',
    },
    {
      title: 'How we work',
      text:
        about.howWeWork ||
        'Understand the problem, plan together, develop in steps, test, and support the handover.',
    },
  ]

  return (
    <>
      <section className="pub-banner pub-banner--mint">
        <div className="nb-container">
          <h1 className="pub-banner__title">About Nyasa Bytes</h1>
          <p className="pub-banner__subtitle">
            {about.body ||
              'We build software for organisations and teach people how to build with technology.'}
          </p>
        </div>
      </section>

      <section className="pub-section pub-section--white">
        <div className="nb-container">
          <h2 className="pub-section__title" style={{ marginBottom: 24 }}>
            What guides us
          </h2>

          <div>
            {rows.map((row) => (
              <div key={row.title} className="pub-value-row">
                <h3>{row.title}</h3>
                <p>{row.text}</p>
              </div>
            ))}
          </div>

          <div className="pub-callout-band pub-callout-band--warm">
            <h3>Collaborate with us</h3>
            <p>
              Talk to us about delivering software together, teaching a course, or supporting a
              community initiative.
            </p>
            <Link to="/contact?topic=Collaboration" className="nb-btn nb-btn--primary">
              <span>Discuss a collaboration</span>
              <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
