import {
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  Handshake,
  LayoutDashboard,
  MessageSquare,
  Settings,
  UserRound,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export interface AdminNavItem {
  title: string
  to: string
  icon: LucideIcon
  /** `true` pour une correspondance exacte (page d'index). */
  end?: boolean
}

export const adminNavItems: AdminNavItem[] = [
  { title: 'Tableau de bord', to: '/admin', icon: LayoutDashboard, end: true },
  { title: 'Profil', to: '/admin/profil', icon: UserRound },
  { title: 'Projets', to: '/admin/projets', icon: FolderKanban },
  { title: 'Compétences', to: '/admin/competences', icon: Wrench },
  { title: 'Expériences', to: '/admin/experiences', icon: BriefcaseBusiness },
  { title: 'Formations et certifications', to: '/admin/formations', icon: GraduationCap },
  { title: 'Services et modalités', to: '/admin/services', icon: Handshake },
  { title: 'Messages', to: '/admin/messages', icon: MessageSquare },
  { title: 'Paramètres', to: '/admin/parametres', icon: Settings },
]

export function isAdminNavItemActive(pathname: string, item: AdminNavItem): boolean {
  if (item.end) {
    return pathname === item.to
  }

  return pathname === item.to || pathname.startsWith(`${item.to}/`)
}

/** Titre de page affiché dans le fil d'Ariane du dashboard. */
export function findAdminPageTitle(pathname: string): string {
  const activeItem = adminNavItems
    .filter((item) => isAdminNavItemActive(pathname, item))
    .sort((a, b) => b.to.length - a.to.length)[0]

  return activeItem?.title ?? 'Administration'
}
