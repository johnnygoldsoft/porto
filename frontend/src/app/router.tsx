import { createBrowserRouter } from 'react-router-dom'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { AdminLayout } from '@/layouts/AdminLayout'
import { PublicLayout } from '@/layouts/PublicLayout'
import { AdminRouteErrorPage } from '@/pages/admin/AdminRouteErrorPage'
import { DashboardPage } from '@/pages/admin/DashboardPage'
import { LoginPage } from '@/pages/admin/LoginPage'
import { AdminProfilePage } from '@/pages/admin/AdminProfilePage'
import { AdminProjectsPage } from '@/pages/admin/AdminProjectsPage'
import { AdminSkillsPage } from '@/pages/admin/AdminSkillsPage'
import { AdminExperiencesPage } from '@/pages/admin/AdminExperiencesPage'
import { AdminEducationsPage } from '@/pages/admin/AdminEducationsPage'
import { AdminServicesPage } from '@/pages/admin/AdminServicesPage'
import { AdminMessagesPage } from '@/pages/admin/AdminMessagesPage'
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage'
import { AboutPage } from '@/pages/public/AboutPage'
import { ContactPage } from '@/pages/public/ContactPage'
import { EducationsPage } from '@/pages/public/EducationsPage'
import { ExperiencesPage } from '@/pages/public/ExperiencesPage'
import { HomePage } from '@/pages/public/HomePage'
import { NotFoundPage } from '@/pages/public/NotFoundPage'
import { ProjectDetailPage } from '@/pages/public/ProjectDetailPage'
import { ProjectsPage } from '@/pages/public/ProjectsPage'
import { RouteErrorPage } from '@/pages/public/RouteErrorPage'
import { ServicesPage } from '@/pages/public/ServicesPage'
import { SkillsPage } from '@/pages/public/SkillsPage'
import { RouteShell } from './RouteShell'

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
