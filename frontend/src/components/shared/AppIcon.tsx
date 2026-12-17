import { Sparkles, type LucideIcon } from 'lucide-react'
import { createElement } from 'react'
import { resolveIcon } from '@/lib/icons'

interface AppIconProps {
  /** Nom d'icône enregistré en base (`services.icon`, `skills.icon`). */
  name: string | null | undefined
  /** Icône de repli lorsqu'aucune correspondance n'est trouvée. */
  fallback?: LucideIcon
  className?: string
}

/**
 * Affiche l'icône Lucide correspondant au nom fourni par l'API, ou une icône
 * de repli. `createElement` est utilisé pour résoudre dynamiquement le composant.
 */
export function AppIcon({ name, fallback: Fallback = Sparkles, className }: AppIconProps) {
  const icon = resolveIcon(name) ?? Fallback

  return createElement(icon, { className, 'aria-hidden': true })
}
