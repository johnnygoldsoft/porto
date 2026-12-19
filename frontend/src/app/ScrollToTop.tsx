import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Remet la page en haut à chaque changement de route (hors ancres internes),
 * pour éviter d'arriver au milieu d'une page après navigation. Déplace aussi
 * le focus sur le conteneur principal afin que les lecteurs d'écran repèrent
 * immédiatement le nouveau contenu.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    const pathnameChanged = previousPathname.current !== pathname
    previousPathname.current = pathname

    if (hash) {
      return
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })

    if (pathnameChanged) {
      const main = document.getElementById('contenu') ?? document.querySelector('main')
      main?.focus({ preventScroll: true })
    }
  }, [pathname, hash])

  return null
}
