import type { PortfolioData, Project } from '@/types/entities'

type JsonObject = Record<string, unknown>

/** Ne conserve que les propriétés renseignées (aucune valeur inventée). */
function withDefined(source: JsonObject): JsonObject {
  return Object.fromEntries(
    Object.entries(source).filter(([, value]) => value !== null && value !== undefined && value !== ''),
  )
}

/**
 * Données structurées de l'accueil : `Person` et `ProfessionalService`,
 * construites uniquement à partir du profil et des paramètres réels de l'API.
 */
export function buildPortfolioJsonLd(portfolio: PortfolioData, pageUrl: string): JsonObject | null {
  const { profile, settings } = portfolio

  if (!profile) {
    return null
  }

  const personId = `${pageUrl}#person`
  const sameAs = [profile.github_url, profile.linkedin_url, profile.website_url].filter(
    (url): url is string => Boolean(url && url.trim()),
  )

  const person: JsonObject = withDefined({
    '@type': 'Person',
    '@id': personId,
    name: profile.full_name,
    alternateName: profile.professional_name,
    jobTitle: profile.headline,
    description: profile.short_bio,
    url: pageUrl,
    email: profile.email_public ? `mailto:${profile.email_public}` : null,
    telephone: profile.phone_public,
    address: profile.location,
    image: profile.avatar_url,
    sameAs: sameAs.length > 0 ? sameAs : null,
  })

  const service: JsonObject = withDefined({
    '@type': 'ProfessionalService',
    '@id': `${pageUrl}#service`,
    name: settings.site_name,
    description: settings.seo_global_description || profile.short_bio,
    url: pageUrl,
    founder: { '@id': personId },
    address: profile.location,
    email: profile.email_public,
    telephone: profile.phone_public,
    image: profile.avatar_url,
  })

  return {
    '@context': 'https://schema.org',
    '@graph': [person, service],
  }
}

/**
 * Données structurées d'une fiche projet : `CreativeWork` alimenté par les
 * seules informations publiées du projet.
 */
export function buildProjectJsonLd(project: Project, pageUrl: string): JsonObject {
  const keywords = project.technologies.map((technology) => technology.name).filter(Boolean)

  return {
    '@context': 'https://schema.org',
    ...withDefined({
      '@type': 'CreativeWork',
      name: project.title,
      headline: project.title,
      description: project.excerpt,
      url: pageUrl,
      image: project.cover_image_url,
      datePublished: project.published_at,
      genre: project.category,
      keywords: keywords.length > 0 ? keywords.join(', ') : null,
    }),
  }
}
