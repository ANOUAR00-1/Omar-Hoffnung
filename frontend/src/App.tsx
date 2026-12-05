import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SiteLayout } from './components/layout/SiteLayout'
import { AdminLayout } from './components/layout/AdminLayout'
import { AdminLocaleShell, RequireAdmin } from './components/admin/AdminRouteShell'
const HomePage = lazy(() => import('./pages/public/HomePage').then((module) => ({ default: module.HomePage })))
const AboutPage = lazy(() => import('./pages/public/AboutPage').then((module) => ({ default: module.AboutPage })))
const CoursesPage = lazy(() => import('./pages/public/CoursesPage').then((module) => ({ default: module.CoursesPage })))
const StoriesPage = lazy(() => import('./pages/public/StoriesPage').then((module) => ({ default: module.StoriesPage })))
const TeamPage = lazy(() => import('./pages/public/TeamPage').then((module) => ({ default: module.TeamPage })))
const TestimonialsPage = lazy(() => import('./pages/public/TestimonialsPage').then((module) => ({ default: module.TestimonialsPage })))
const BlogPage = lazy(() => import('./pages/public/BlogPage').then((module) => ({ default: module.BlogPage })))
const BlogPostPage = lazy(() => import('./pages/public/BlogPostPage').then((module) => ({ default: module.BlogPostPage })))
const ContactPage = lazy(() => import('./pages/public/ContactPage').then((module) => ({ default: module.ContactPage })))
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage').then((module) => ({ default: module.NotFoundPage })))
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then((module) => ({ default: module.AdminLoginPage })))
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then((module) => ({ default: module.AdminDashboardPage })))
const AdminPagesPage = lazy(() => import('./pages/admin/AdminPagesPage').then((module) => ({ default: module.AdminPagesPage })))
const AdminPageDetailPage = lazy(() => import('./pages/admin/AdminPageDetailPage').then((module) => ({ default: module.AdminPageDetailPage })))
const AdminCollectionPage = lazy(() => import('./pages/admin/AdminCollectionPage').then((module) => ({ default: module.AdminCollectionPage })))
const AdminBlogPage = lazy(() => import('./pages/admin/AdminBlogPage').then((module) => ({ default: module.AdminBlogPage })))
const AdminMediaPage = lazy(() => import('./pages/admin/AdminMediaPage').then((module) => ({ default: module.AdminMediaPage })))
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage').then((module) => ({ default: module.AdminSettingsPage })))

function PageLoading() {
  const { t } = useTranslation()
  return <main className="route-loading" role="status" aria-live="polite">{t('ui.loading')}</main>
}

function LazyPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageLoading />}>{children}</Suspense>
}
export function App() {
  return <Routes>
    <Route element={<SiteLayout />}>
      <Route path="/" element={<LazyPage><HomePage /></LazyPage>} />
      <Route path="/about" element={<LazyPage><AboutPage /></LazyPage>} />
      <Route path="/courses" element={<LazyPage><CoursesPage /></LazyPage>} />
      <Route path="/stories" element={<LazyPage><StoriesPage /></LazyPage>} />
      <Route path="/student-stories" element={<LazyPage><StoriesPage /></LazyPage>} />
      <Route path="/team" element={<LazyPage><TeamPage /></LazyPage>} />
      <Route path="/testimonials" element={<LazyPage><TestimonialsPage /></LazyPage>} />
      <Route path="/blog" element={<LazyPage><BlogPage /></LazyPage>} />
      <Route path="/blog/:slug" element={<LazyPage><BlogPostPage /></LazyPage>} />
      <Route path="/contact" element={<LazyPage><ContactPage /></LazyPage>} />
      {/* Inside the public layout, so a 404 keeps the nav, the footer and the
          per-route <title> instead of falling back to the static one. */}
      <Route path="*" element={<LazyPage><NotFoundPage /></LazyPage>} />
    </Route>
    <Route path="/admin" element={<AdminLocaleShell />}>
      <Route path="login" element={<LazyPage><AdminLoginPage /></LazyPage>} />
      <Route element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route index element={<LazyPage><AdminDashboardPage /></LazyPage>} />
          <Route path="pages" element={<LazyPage><AdminPagesPage /></LazyPage>} />
          <Route path="pages/:pageId" element={<LazyPage><AdminPageDetailPage /></LazyPage>} />
          <Route path="landing" element={<Navigate to="/admin/pages/home" replace />} />
          <Route path="courses" element={<LazyPage><AdminCollectionPage collection="courses" /></LazyPage>} />
          <Route path="stories" element={<LazyPage><AdminCollectionPage collection="stories" /></LazyPage>} />
          <Route path="team" element={<LazyPage><AdminCollectionPage collection="team" /></LazyPage>} />
          <Route path="testimonials" element={<LazyPage><AdminCollectionPage collection="testimonials" /></LazyPage>} />
          <Route path="blog" element={<LazyPage><AdminBlogPage /></LazyPage>} />
          <Route path="media" element={<LazyPage><AdminMediaPage /></LazyPage>} />
          <Route path="settings" element={<LazyPage><AdminSettingsPage /></LazyPage>} />
        </Route>
      </Route>
    </Route>
  </Routes>
}
