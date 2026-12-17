import { Outlet } from 'react-router-dom'
import { ScrollToTop } from './ScrollToTop'

/** Racine de toutes les routes : réinitialise le défilement à chaque navigation. */
export function RouteShell() {
  return (
    <>
      <ScrollToTop />
      <Outlet />
    </>
  )
}
