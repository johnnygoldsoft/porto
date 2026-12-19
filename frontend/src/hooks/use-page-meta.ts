import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { FALLBACK_SITE_NAME } from '@/lib/constants'

interface PageMeta {
  title?: string | null
  description?: string | null
  image?: string | null
  type?: 'website' | 'article'
  noindex?: boolean
  jsonLd?: Record<string, unknown> | null
}

const JSON_LD_ID = 'page-structured-data'
const CANONICAL_SELECTOR = 'link[rel="canonical"]'

function upsertMeta(attribute: 'name' | 'property', key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

function removeMeta(attribute: 'name' | 'property', key: string): void {
  document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)?.remove()
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>(CANONICAL_SELECTOR)

  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }

  link.href = href
}

function removeCanonical(): void {
  document.head.querySelector(CANONICAL_SELECTOR)?.remove()
}

function upsertJsonLd(json: string | null): void {
  document.getElementById(JSON_LD_ID)?.remove()

  if (!json) {
    return
  }

  const script = document.createElement('script')
  script.id = JSON_LD_ID
  script.type = 'application/ld+json'
  script.textContent = json
  document.head.appendChild(script)
}

/**
 * Met à jour les métadonnées de la page courante : titre, description,
 * Open Graph, URL canonique, robots et données structurées JSON-LD.
 *
 * Les valeurs absentes sont retirées du document afin qu'aucune métadonnée
 * d'une page précédente (image de projet, JSON-LD, etc.) ne subsiste.
 */
export function usePageMeta({
  title,
  description,
  image,
  type = 'website',
  noindex = false,
  jsonLd = null,
}: PageMeta): void {
  const { pathname } = useLocation()
  const canonical =
    typeof window === 'undefined' ? pathname : new URL(pathname, window.location.origin).toString()
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : null

  useEffect(() => {
    const nextTitle = title?.trim() || FALLBACK_SITE_NAME
    const nextDescription = description?.trim() ?? ''
    const nextImage = image?.trim() || null

    document.title = nextTitle
    upsertMeta('name', 'description', nextDescription)
    upsertMeta('property', 'og:title', nextTitle)
    upsertMeta('property', 'og:description', nextDescription)
    upsertMeta('property', 'og:type', type)
    upsertMeta('property', 'og:site_name', FALLBACK_SITE_NAME)
    upsertMeta('property', 'og:locale', 'fr_FR')
    upsertMeta('name', 'twitter:card', nextImage ? 'summary_large_image' : 'summary')
    upsertMeta('name', 'twitter:title', nextTitle)
    upsertMeta('name', 'twitter:description', nextDescription)

    if (nextImage) {
      upsertMeta('property', 'og:image', nextImage)
      upsertMeta('name', 'twitter:image', nextImage)
    } else {
      removeMeta('property', 'og:image')
      removeMeta('name', 'twitter:image')
    }

    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')

    if (noindex) {
      removeMeta('property', 'og:url')
      removeCanonical()
    } else {
      upsertMeta('property', 'og:url', canonical)
      upsertCanonical(canonical)
    }

    upsertJsonLd(jsonLdString)
  }, [title, description, image, type, noindex, canonical, jsonLdString])
}

/**
 * Interdit l'indexation d'une zone privée (dashboard, connexion) et retire les
 * métadonnées publiques (canonique, JSON-LD) qui n'ont pas de sens côté admin.
 */
export function useNoindex(): void {
  useEffect(() => {
    upsertMeta('name', 'robots', 'noindex, nofollow')
    removeMeta('property', 'og:url')
    removeMeta('property', 'og:image')
    removeMeta('name', 'twitter:image')
    removeCanonical()
    upsertJsonLd(null)

    return () => {
      removeMeta('name', 'robots')
    }
  }, [])
}
