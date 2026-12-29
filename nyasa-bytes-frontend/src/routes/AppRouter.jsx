import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { PublicLayout } from '../layouts/PublicLayout.jsx'
import { StudioLayout } from '../layouts/StudioLayout.jsx'

// Public pages (eagerly bundled for fast public initial paint)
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

// Admin Content Studio pages (lazy-loaded to keep public bundle lean)
const AdminSignInPage = lazy(() =>
  import('../features/auth/components/AdminSignInPage.jsx').then((m) => ({ default: m.AdminSignInPage })),
)
const DashboardOverviewPage = lazy(() =>
  import('../features/dashboard/components/DashboardOverviewPage.jsx').then((m) => ({
    default: m.DashboardOverviewPage,
  })),
)
const ServicesManagementPage = lazy(() =>
  import('../features/services/components/ServicesManagementPage.jsx').then((m) => ({
    default: m.ServicesManagementPage,
  })),
)
const ServiceEditorPage = lazy(() =>
  import('../features/services/components/ServiceEditorPage.jsx').then((m) => ({
    default: m.ServiceEditorPage,
  })),
)
const ServicePublishConfirmPage = lazy(() =>
  import('../features/services/components/ServicePublishConfirmPage.jsx').then((m) => ({
    default: m.ServicePublishConfirmPage,
  })),
)
const ServicePublishedPage = lazy(() =>
  import('../features/services/components/ServicePublishedPage.jsx').then((m) => ({
    default: m.ServicePublishedPage,
  })),
)
const TrainingManagementPage = lazy(() =>
  import('../features/programmes/components/TrainingManagementPage.jsx').then((m) => ({
    default: m.TrainingManagementPage,
  })),
)
const CourseEditorPage = lazy(() =>
  import('../features/programmes/components/CourseEditorPage.jsx').then((m) => ({
    default: m.CourseEditorPage,
  })),
)
const RegistrationsManagementPage = lazy(() =>
  import('../features/registrations/components/RegistrationsManagementPage.jsx').then((m) => ({
    default: m.RegistrationsManagementPage,
  })),
)
const CommunityManagementPage = lazy(() =>
  import('../features/events/components/CommunityManagementPage.jsx').then((m) => ({
    default: m.CommunityManagementPage,
  })),
)
const EventEditorPage = lazy(() =>
  import('../features/events/components/EventEditorPage.jsx').then((m) => ({
    default: m.EventEditorPage,
  })),
)
const ProjectsManagementPage = lazy(() =>
  import('../features/projects/components/ProjectsManagementPage.jsx').then((m) => ({
    default: m.ProjectsManagementPage,
  })),
)
const ProjectEditorPage = lazy(() =>
  import('../features/projects/components/ProjectEditorPage.jsx').then((m) => ({
    default: m.ProjectEditorPage,
  })),
)
const PagesManagementPage = lazy(() =>
  import('../features/site/components/PagesManagementPage.jsx').then((m) => ({
    default: m.PagesManagementPage,
  })),
)
const HomepageEditorPage = lazy(() =>
  import('../features/site/components/HomepageEditorPage.jsx').then((m) => ({
    default: m.HomepageEditorPage,
  })),
)
const PageContentEditorPage = lazy(() =>
  import('../features/site/components/PageContentEditorPage.jsx').then((m) => ({
    default: m.PageContentEditorPage,
  })),
)
const ContentPreviewPage = lazy(() =>
  import('../features/site/components/ContentPreviewPage.jsx').then((m) => ({
    default: m.ContentPreviewPage,
  })),
)
const EnquiriesManagementPage = lazy(() =>
  import('../features/enquiries/components/EnquiriesManagementPage.jsx').then((m) => ({
    default: m.EnquiriesManagementPage,
  })),
)
const MediaLibraryPage = lazy(() =>
  import('../features/media/components/MediaLibraryPage.jsx').then((m) => ({
    default: m.MediaLibraryPage,
  })),
)
const RolesPermissionsPage = lazy(() =>
  import('../features/settings/components/RolesPermissionsPage.jsx').then((m) => ({
    default: m.RolesPermissionsPage,
  })),
)

function RouteFallback() {
  return (
    <div style={{ padding: '48px 24px', color: 'var(--nb-text-muted)', fontSize: 14 }} role="status">
      Loading workspace…
    </div>
  )
}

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
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public website */}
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

          {/* Staff sign in */}
          <Route path="/admin/sign-in" element={<AdminSignInPage />} />

          {/* Protected Admin Content Studio */}
          <Route path="/admin" element={<StudioLayout />}>
            <Route index element={<DashboardOverviewPage />} />
            <Route path="services" element={<ServicesManagementPage />} />
            <Route path="services/new" element={<ServiceEditorPage isNew />} />
            <Route path="services/:id/edit" element={<ServiceEditorPage />} />
            <Route path="services/:id/publish" element={<ServicePublishConfirmPage />} />
            <Route path="services/:id/published" element={<ServicePublishedPage />} />
            <Route path="training" element={<TrainingManagementPage />} />
            <Route path="training/new" element={<CourseEditorPage isNew />} />
            <Route path="training/:id/edit" element={<CourseEditorPage />} />
            <Route path="registrations" element={<RegistrationsManagementPage />} />
            <Route path="community" element={<CommunityManagementPage />} />
            <Route path="community/new" element={<EventEditorPage isNew />} />
            <Route path="community/:id/edit" element={<EventEditorPage />} />
            <Route path="projects" element={<ProjectsManagementPage />} />
            <Route path="projects/new" element={<ProjectEditorPage isNew />} />
            <Route path="projects/:id/edit" element={<ProjectEditorPage />} />
            <Route path="content" element={<PagesManagementPage />} />
            <Route path="content/homepage" element={<HomepageEditorPage />} />
            <Route path="content/:slug" element={<PageContentEditorPage />} />
            <Route path="preview/:type/:id" element={<ContentPreviewPage />} />
            <Route path="enquiries" element={<EnquiriesManagementPage />} />
            <Route path="media" element={<MediaLibraryPage />} />
            <Route path="settings" element={<RolesPermissionsPage />} />
            <Route
              path="*"
              element={
                <div className="nb-card">
                  <span className="nb-eyebrow">404</span>
                  <h1 style={{ fontSize: 36 }}>Workspace page not found</h1>
                  <p style={{ color: 'var(--nb-text-muted)', marginTop: 8 }}>
                    The page you requested does not exist in the Content Studio.
                  </p>
                  <Link to="/admin" className="nb-btn nb-btn--primary" style={{ marginTop: 24 }}>
                    Back to overview
                  </Link>
                </div>
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
