import { useEffect } from 'react'
import { FALLBACK_SITE_NAME } from '@/lib/constants'

/** Met à jour le titre de l'onglet (SEO / accessibilité). */
export function usePageTitle(title?: string | null): void {
  useEffect(() => {
    const nextTitle = title?.trim()

    document.title = nextTitle && nextTitle.length > 0 ? nextTitle : FALLBACK_SITE_NAME
  }, [title])
}
