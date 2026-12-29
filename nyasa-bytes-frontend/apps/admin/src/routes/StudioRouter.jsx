import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { StudioLayout } from '../layouts/StudioLayout.jsx'

const AdminSignInPage = lazy(() =>
  import('../features/auth/components/AdminSignInPage.jsx').then((module) => ({
    default: module.AdminSignInPage,
  })),
)
const DashboardOverviewPage = lazy(() =>
  import('../features/dashboard/components/DashboardOverviewPage.jsx').then((module) => ({
    default: module.DashboardOverviewPage,
  })),
)
const ServicesManagementPage = lazy(() =>
  import('../features/services/components/ServicesManagementPage.jsx').then((module) => ({
    default: module.ServicesManagementPage,
  })),
)
const ServiceEditorPage = lazy(() =>
  import('../features/services/components/ServiceEditorPage.jsx').then((module) => ({
    default: module.ServiceEditorPage,
  })),
)
const ServicePublishConfirmPage = lazy(() =>
  import('../features/services/components/ServicePublishConfirmPage.jsx').then((module) => ({
    default: module.ServicePublishConfirmPage,
  })),
)
const ServicePublishedPage = lazy(() =>
  import('../features/services/components/ServicePublishedPage.jsx').then((module) => ({
    default: module.ServicePublishedPage,
  })),
)
const TrainingManagementPage = lazy(() =>
  import('../features/programmes/components/TrainingManagementPage.jsx').then((module) => ({
    default: module.TrainingManagementPage,
  })),
)
const CourseEditorPage = lazy(() =>
  import('../features/programmes/components/CourseEditorPage.jsx').then((module) => ({
    default: module.CourseEditorPage,
  })),
)
const RegistrationsManagementPage = lazy(() =>
  import('../features/registrations/components/RegistrationsManagementPage.jsx').then((module) => ({
    default: module.RegistrationsManagementPage,
  })),
)
const CommunityManagementPage = lazy(() =>
  import('../features/events/components/CommunityManagementPage.jsx').then((module) => ({
    default: module.CommunityManagementPage,
  })),
)
const EventEditorPage = lazy(() =>
  import('../features/events/components/EventEditorPage.jsx').then((module) => ({
    default: module.EventEditorPage,
  })),
)
const ProjectsManagementPage = lazy(() =>
  import('../features/projects/components/ProjectsManagementPage.jsx').then((module) => ({
    default: module.ProjectsManagementPage,
  })),
)
const ProjectEditorPage = lazy(() =>
  import('../features/projects/components/ProjectEditorPage.jsx').then((module) => ({
    default: module.ProjectEditorPage,
  })),
)
const PagesManagementPage = lazy(() =>
  import('../features/site/components/PagesManagementPage.jsx').then((module) => ({
    default: module.PagesManagementPage,
  })),
)
const HomepageEditorPage = lazy(() =>
  import('../features/site/components/HomepageEditorPage.jsx').then((module) => ({
    default: module.HomepageEditorPage,
  })),
)
const PageContentEditorPage = lazy(() =>
  import('../features/site/components/PageContentEditorPage.jsx').then((module) => ({
    default: module.PageContentEditorPage,
  })),
)
const ContentPreviewPage = lazy(() =>
  import('../features/site/components/ContentPreviewPage.jsx').then((module) => ({
    default: module.ContentPreviewPage,
  })),
)
const EnquiriesManagementPage = lazy(() =>
  import('../features/enquiries/components/EnquiriesManagementPage.jsx').then((module) => ({
    default: module.EnquiriesManagementPage,
  })),
)
const MediaLibraryPage = lazy(() =>
  import('../features/media/components/MediaLibraryPage.jsx').then((module) => ({
    default: module.MediaLibraryPage,
  })),
)
const RolesPermissionsPage = lazy(() =>
  import('../features/settings/components/RolesPermissionsPage.jsx').then((module) => ({
    default: module.RolesPermissionsPage,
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
  )
}

export function StudioRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/admin/sign-in" element={<AdminSignInPage />} />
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
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
