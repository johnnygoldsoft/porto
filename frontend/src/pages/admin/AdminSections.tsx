import { AdminPlaceholderPage } from './AdminPlaceholderPage'

/*
 * Écrans d'administration provisoires.
 * Chacun sera remplacé par sa page réelle (liste, formulaires, mutations) lors
 * de la construction du dashboard, sans changer les routes déjà en place.
 */

export function AdminProfilePage() {
  return (
    <AdminPlaceholderPage
      title="Profil"
      description="Identité, présentation, coordonnées publiques et liens sociaux."
    />
  )
}

export function AdminProjectsPage() {
  return (
    <AdminPlaceholderPage
      title="Projets"
      description="Créer, publier et ordonner les projets présentés sur le site."
    />
  )
}

export function AdminSkillsPage() {
  return (
    <AdminPlaceholderPage
      title="Compétences"
      description="Gérer les compétences, leurs catégories et leur ordre d'affichage."
    />
  )
}

export function AdminExperiencesPage() {
  return (
    <AdminPlaceholderPage
      title="Expériences"
      description="Renseigner les postes et missions du parcours professionnel."
    />
  )
}

export function AdminEducationsPage() {
  return (
    <AdminPlaceholderPage
      title="Formations et certifications"
      description="Gérer les diplômes, formations et certifications."
    />
  )
}

export function AdminServicesPage() {
  return (
    <AdminPlaceholderPage
      title="Services et modalités"
      description="Décrire les services proposés et les conditions de collaboration."
    />
  )
}

export function AdminMessagesPage() {
  return (
    <AdminPlaceholderPage
      title="Messages"
      description="Consulter les messages reçus, les marquer comme lus ou les archiver."
    />
  )
}

export function AdminSettingsPage() {
  return (
    <AdminPlaceholderPage
      title="Paramètres"
      description="Nom du site, identité visuelle, SEO global et sections activées."
    />
  )
}
