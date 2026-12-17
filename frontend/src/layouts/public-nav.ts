export interface PublicNavItem {
  label: string
  to: string
}

/** Navigation principale du site public. */
export const publicNavItems: PublicNavItem[] = [
  { label: 'Accueil', to: '/' },
  { label: 'À propos', to: '/a-propos' },
  { label: 'Compétences', to: '/competences' },
  { label: 'Expériences', to: '/experiences' },
  { label: 'Projets', to: '/projets' },
  { label: 'Contact', to: '/contact' },
]
