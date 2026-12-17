import { useEffect } from 'react'
import { FALLBACK_SITE_NAME } from '@/lib/constants'

interface PageMeta {
  title?: string | null
  description?: string | null
}

function upsertMeta(attribute: 'name' | 'property', key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

/**
 * Met à jour le titre de l'onglet et les métadonnées essentielles
 * (description, Open Graph) pour la page courante.
 */
export function usePageMeta({ title, description }: PageMeta): void {
  useEffect(() => {
    const nextTitle = title?.trim() || FALLBACK_SITE_NAME
    const nextDescription = description?.trim() ?? ''

    document.title = nextTitle
    upsertMeta('name', 'description', nextDescription)
    upsertMeta('property', 'og:title', nextTitle)
    upsertMeta('property', 'og:description', nextDescription)
  }, [title, description])
}
