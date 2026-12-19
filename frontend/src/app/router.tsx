/* eslint-disable react-refresh/only-export-components -- fichier de configuration du routeur (pas un module de composants). */
import { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { AdminLayout } from '@/layouts/AdminLayout'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AdminRouteErrorPage } from '@/pages/admin/AdminRouteErrorPage'
import { RouteErrorPage } from '@/pages/public/RouteErrorPage'
import { RouteShell } from './RouteShell'

// Code-splitting par route : chaque page est chargée à la demande via un
// chunk séparé (voir les fallbacks Suspense dans RouteShell et les layouts).
const HomePage = lazy(() => import('@/pages/public/HomePage').then((m) => ({ default: m.HomePage })))
const AboutPage = lazy(() =>
  import('@/pages/public/AboutPage').then((m) => ({ default: m.AboutPage })),
)
const SkillsPage = lazy(() =>
  import('@/pages/public/SkillsPage').then((m) => ({ default: m.SkillsPage })),
)
const ExperiencesPage = lazy(() =>
  import('@/pages/public/ExperiencesPage').then((m) => ({ default: m.ExperiencesPage })),
)
const EducationsPage = lazy(() =>
  import('@/pages/public/EducationsPage').then((m) => ({ default: m.EducationsPage })),
)
const ProjectsPage = lazy(() =>
  import('@/pages/public/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
)
const ProjectDetailPage = lazy(() =>
  import('@/pages/public/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })),
)
const ServicesPage = lazy(() =>
  import('@/pages/public/ServicesPage').then((m) => ({ default: m.ServicesPage })),
)
const ContactPage = lazy(() =>
  import('@/pages/public/ContactPage').then((m) => ({ default: m.ContactPage })),
)
const NotFoundPage = lazy(() =>
  import('@/pages/public/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)
const LoginPage = lazy(() =>
  import('@/pages/admin/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const DashboardPage = lazy(() =>
  import('@/pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const AdminProfilePage = lazy(() =>
  import('@/pages/admin/AdminProfilePage').then((m) => ({ default: m.AdminProfilePage })),
)
const AdminProjectsPage = lazy(() =>
  import('@/pages/admin/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage })),
)
const AdminSkillsPage = lazy(() =>
  import('@/pages/admin/AdminSkillsPage').then((m) => ({ default: m.AdminSkillsPage })),
)
const AdminExperiencesPage = lazy(() =>
  import('@/pages/admin/AdminExperiencesPage').then((m) => ({ default: m.AdminExperiencesPage })),
)
const AdminEducationsPage = lazy(() =>
  import('@/pages/admin/AdminEducationsPage').then((m) => ({ default: m.AdminEducationsPage })),
)
const AdminServicesPage = lazy(() =>
  import('@/pages/admin/AdminServicesPage').then((m) => ({ default: m.AdminServicesPage })),
)
const AdminMessagesPage = lazy(() =>
  import('@/pages/admin/AdminMessagesPage').then((m) => ({ default: m.AdminMessagesPage })),
)
const AdminSettingsPage = lazy(() =>
  import('@/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })),
)

export const router = createBrowserRouter([
  {
    element: <RouteShell />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'a-propos', element: <AboutPage /> },
          { path: 'competences', element: <SkillsPage /> },
          { path: 'experiences', element: <ExperiencesPage /> },
          { path: 'formations', element: <EducationsPage /> },
          { path: 'projets', element: <ProjectsPage /> },
          { path: 'projets/:slug', element: <ProjectDetailPage /> },
          { path: 'services', element: <ServicesPage /> },
          { path: 'contact', element: <ContactPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        path: '/admin',
        element: <RequireAuth />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {
                // Filet de sécurité : toute erreur inattendue d'une page admin
                // affiche un écran dédié au lieu d'une page blanche.
                errorElement: <AdminRouteErrorPage />,
                children: [
                  { index: true, element: <DashboardPage /> },
                  { path: 'profil', element: <AdminProfilePage /> },
                  { path: 'projets', element: <AdminProjectsPage /> },
                  { path: 'competences', element: <AdminSkillsPage /> },
                  { path: 'experiences', element: <AdminExperiencesPage /> },
                  { path: 'formations', element: <AdminEducationsPage /> },
                  { path: 'services', element: <AdminServicesPage /> },
                  { path: 'messages', element: <AdminMessagesPage /> },
                  { path: 'parametres', element: <AdminSettingsPage /> },
                ],
              },
            ],
          },
        ],
      },
      {
        path: '/admin/connexion',
        element: <LoginPage />,
      },
    ],
  },
])
