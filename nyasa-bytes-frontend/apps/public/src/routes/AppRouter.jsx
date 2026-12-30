import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { PublicLayout } from '../layouts/PublicLayout.jsx'

// Public pages (eagerly bundled for fast public initial paint).
import { HomePage } from '../features/site/components/HomePage.jsx'
import { AboutPage } from '../features/site/components/AboutPage.jsx'
import { SolutionsPage } from '../features/services/components/SolutionsPage.jsx'
import { ServiceDetailPage } from '../features/services/components/ServiceDetailPage.jsx'
import { AcademyPage } from '../features/programmes/components/AcademyPage.jsx'
import { CourseCataloguePage } from '../features/programmes/components/CourseCataloguePage.jsx'
import { CourseDetailPage } from '../features/programmes/components/CourseDetailPage.jsx'
import { CourseRegistrationPage } from '../features/registrations/components/CourseRegistrationPage.jsx'
import { RegistrationReceivedPage } from '../features/registrations/components/RegistrationReceivedPage.jsx'
import { CommunityPage } from '../features/events/components/CommunityPage.jsx'
import { EventDetailPage } from '../features/events/components/EventDetailPage.jsx'
import { CaseStudyPage } from '../features/projects/components/CaseStudyPage.jsx'
import { ContactPage } from '../features/enquiries/components/ContactPage.jsx'
import { ProjectEnquiryPage } from '../features/enquiries/components/ProjectEnquiryPage.jsx'
import { EnquiryReceivedPage } from '../features/enquiries/components/EnquiryReceivedPage.jsx'
import { LegalPage } from '../features/site/components/LegalPage.jsx'

function NotFoundPage() {
  return (
    <section className="pub-section pub-section--white">
      <div className="nb-container nb-stack-4" style={{ alignItems: 'flex-start' }}>
        <span className="nb-eyebrow">404</span>
        <h1 style={{ fontSize: 40 }}>Page not found</h1>
        <p style={{ color: 'var(--nb-text-muted)' }}>
          The page you are looking for doesn&apos;t exist or may have moved.
        </p>
        <Link to="/" className="nb-btn nb-btn--primary">
          Back to home
        </Link>
      </div>
    </section>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/solutions" element={<SolutionsPage />} />
          <Route path="/solutions/:slug" element={<ServiceDetailPage />} />
          <Route path="/academy" element={<AcademyPage />} />
          <Route path="/academy/catalogue" element={<CourseCataloguePage />} />
          <Route path="/academy/catalogue/:slug" element={<CourseDetailPage />} />
          <Route path="/academy/catalogue/:slug/register" element={<CourseRegistrationPage />} />
          <Route path="/academy/catalogue/:slug/registered" element={<RegistrationReceivedPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/community/:slug" element={<EventDetailPage />} />
          <Route path="/projects/:slug" element={<CaseStudyPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/contact/project-enquiry" element={<ProjectEnquiryPage />} />
          <Route path="/contact/project-enquiry/received" element={<EnquiryReceivedPage />} />
          <Route path="/privacy" element={<LegalPage privacy />} />
          <Route path="/accessibility" element={<LegalPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
