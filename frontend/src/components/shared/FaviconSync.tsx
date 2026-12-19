import { useEffect } from 'react'
import { usePortfolio } from '@/features/portfolio/hooks'

const FALLBACK_FAVICON = '/favicon.svg'

function resolveIconType(url: string): string | null {
  const path = url.split(/[?#]/)[0]?.toLowerCase() ?? ''

  if (path.endsWith('.svg')) return 'image/svg+xml'
  if (path.endsWith('.png')) return 'image/png'
  if (path.endsWith('.ico')) return 'image/x-icon'
  if (path.endsWith('.webp')) return 'image/webp'

  return null
}

/**
 * Synchronise le favicon de l'onglet avec celui configuré dans les paramètres
 * du site (données API). Retombe sur `/favicon.svg` tant qu'aucun n'est défini.
 */
export function FaviconSync() {
  const { data } = usePortfolio()
  const faviconUrl = data?.settings.favicon_url?.trim() || FALLBACK_FAVICON

  useEffect(() => {
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]')

    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }

    link.href = faviconUrl

    const type = resolveIconType(faviconUrl)

    if (type) {
      link.type = type
    } else {
      link.removeAttribute('type')
    }
  }, [faviconUrl])

  return null
}
