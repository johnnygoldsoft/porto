import type { SectionsEnabled, SiteSettings } from '@/types/entities'

export type SectionKey = keyof SectionsEnabled

/**
 * Indique si une section publique est activée dans les paramètres du site.
 * Par défaut (paramètres non encore chargés) toutes les sections sont visibles.
 */
export function isSectionEnabled(
  settings: Pick<SiteSettings, 'sections_enabled'> | undefined,
  key: SectionKey,
): boolean {
  return settings?.sections_enabled[key] ?? true
}
