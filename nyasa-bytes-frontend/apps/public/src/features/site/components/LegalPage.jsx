export function LegalPage({ privacy = false }) {
  const isPrivacy = privacy

  return (
    <>
      <section className="pub-banner">
        <div className="nb-container">
          <span className="nb-eyebrow">Nyasa Bytes</span>
          <h1 className="pub-banner__title">{isPrivacy ? 'Privacy' : 'Accessibility'}</h1>
        </div>
      </section>
      <section className="pub-section pub-section--white">
        <div className="nb-container nb-stack-6" style={{ maxWidth: 780 }}>
          {isPrivacy ? (
            <>
              <p>
                Nyasa Bytes uses the information you submit only to respond to enquiries,
                manage programme registrations and improve our services.
              </p>
              <p>
                For privacy searches, exports or deletion requests, contact us through the
                public contact form.
              </p>
            </>
          ) : (
            <>
              <p>
                Nyasa Bytes aims to provide an accessible experience across desktop, tablet
                and mobile devices.
              </p>
              <p>
                If you encounter a barrier or need content in another format, contact us
                through the public contact form.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  )
}
