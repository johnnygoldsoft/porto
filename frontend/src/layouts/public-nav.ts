import type { SectionKey } from '@/lib/sections'

export interface PublicNavItem {
  label: string
  to: string
  /** Section des paramètres du site qui conditionne l'affichage du lien. */
  section?: SectionKey
}

/** Navigation principale du site public (ordre défini par le cahier des charges). */
export const publicNavItems: PublicNavItem[] = [
  { label: 'Accueil', to: '/' },
  { label: 'À propos', to: '/a-propos', section: 'about' },
  { label: 'Compétences', to: '/competences', section: 'skills' },
  { label: 'Expériences', to: '/experiences', section: 'experiences' },
  { label: 'Projets', to: '/projets', section: 'projects' },
  { label: 'Contact', to: '/contact', section: 'contact' },
]

/** Liens de pied de page : navigation complète, y compris formations et services. */
export const publicFooterNavItems: PublicNavItem[] = [
  { label: 'Accueil', to: '/' },
  { label: 'À propos', to: '/a-propos', section: 'about' },
  { label: 'Compétences', to: '/competences', section: 'skills' },
  { label: 'Expériences', to: '/experiences', section: 'experiences' },
  { label: 'Formations et certifications', to: '/formations', section: 'educations' },
  { label: 'Projets', to: '/projets', section: 'projects' },
  { label: 'Services et collaboration', to: '/services', section: 'services' },
  { label: 'Contact', to: '/contact', section: 'contact' },
]
