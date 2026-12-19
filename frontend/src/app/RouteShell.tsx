import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { PageLoader } from '@/components/feedback/PageLoader'
import { ScrollToTop } from './ScrollToTop'

/**
 * Racine de toutes les routes : réinitialise le défilement à chaque navigation
 * et affiche un état de chargement accessible pendant le chargement différé
 * d'une page (code-splitting par route).
 */
export function RouteShell() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader label="Chargement de la page…" />}>
        <Outlet />
      </Suspense>
    </>
  )
}
