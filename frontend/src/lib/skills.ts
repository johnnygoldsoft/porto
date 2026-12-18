import { Database, Layers, Monitor, Network, Palette, Server, Smartphone, Wrench, type LucideIcon } from 'lucide-react'
import type { Skill } from '@/types/entities'

/** Ordre d'affichage recommandé des catégories de compétences. */
export const SKILL_CATEGORY_ORDER = [
  'Web & Mobile',
  'Backend',
  'Frontend',
  'Bases de données & Cloud',
  'UI/UX & Multimédia',
  'Réseaux & Systèmes',
  'Outils',
] as const

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'Web & Mobile': Smartphone,
  Backend: Server,
  Frontend: Monitor,
  'Bases de données & Cloud': Database,
  'UI/UX & Multimédia': Palette,
  'Réseaux & Systèmes': Network,
  Outils: Wrench,
}

export interface SkillGroup<T extends Skill = Skill> {
  category: string
  skills: T[]
}

/**
 * Regroupe les compétences par catégorie en respectant l'ordre recommandé ;
 * les catégories supplémentaires sont ajoutées par ordre alphabétique.
 */
export function groupSkillsByCategory<T extends Skill>(skills: T[]): SkillGroup<T>[] {
  const groups = new Map<string, T[]>()

  for (const skill of skills) {
    const category = skill.category.trim() || 'Autres'
    const existing = groups.get(category)

    if (existing) {
      existing.push(skill)
    } else {
      groups.set(category, [skill])
    }
  }

  const order = new Map<string, number>(SKILL_CATEGORY_ORDER.map((category, index) => [category, index]))

  return [...groups.entries()]
    .sort(([a], [b]) => {
      const orderA = order.get(a)
      const orderB = order.get(b)

      if (orderA !== undefined && orderB !== undefined) return orderA - orderB
      if (orderA !== undefined) return -1
      if (orderB !== undefined) return 1

      return a.localeCompare(b, 'fr')
    })
    .map(([category, categorySkills]) => ({ category, skills: categorySkills }))
}

/** Icône sobre associée à une catégorie de compétences. */
export function getCategoryIcon(category: string): LucideIcon {
  return CATEGORY_ICONS[category] ?? Layers
}
