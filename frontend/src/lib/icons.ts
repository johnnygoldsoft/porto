import {
  Award,
  Boxes,
  Briefcase,
  Cloud,
  Code,
  Database,
  Globe,
  GraduationCap,
  Layers,
  Monitor,
  Network,
  Palette,
  PenTool,
  Server,
  ShieldCheck,
  Smartphone,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

/**
 * Correspondance entre le nom d'icône enregistré en base (`services.icon`,
 * `skills.icon`) et une icône Lucide. La recherche est insensible à la casse.
 */
const ICONS: Record<string, LucideIcon> = {
  award: Award,
  boxes: Boxes,
  briefcase: Briefcase,
  cloud: Cloud,
  code: Code,
  database: Database,
  globe: Globe,
  graduationcap: GraduationCap,
  layers: Layers,
  monitor: Monitor,
  network: Network,
  palette: Palette,
  pentool: PenTool,
  server: Server,
  shieldcheck: ShieldCheck,
  smartphone: Smartphone,
  wrench: Wrench,
}

/** Noms d'icônes reconnus, proposés comme aide à la saisie dans l'administration. */
export const AVAILABLE_ICON_NAMES = Object.keys(ICONS)

/** Renvoie l'icône Lucide correspondant au nom fourni, ou `null` si inconnue. */
export function resolveIcon(name: string | null | undefined): LucideIcon | null {
  if (!name) {
    return null
  }

  return ICONS[name.trim().toLowerCase()] ?? null
}
