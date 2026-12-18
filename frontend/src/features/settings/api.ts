import { get, post, put } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { CollaborationTerms, SectionsEnabled, SiteSettings } from '@/types/entities'

export type SectionKey = keyof SectionsEnabled

/** Paramètres du site complets (`GET /admin/settings`). */
export async function fetchAdminSettings(): Promise<SiteSettings> {
  const response = await get<ApiResponse<SiteSettings>>('/admin/settings')
  return response.data
}

/**
 * Enregistre les paramètres (identité, SEO, sections, logo, favicon).
 * `FormData` avec `_method=put` pour transmettre les fichiers en multipart.
 */
export async function updateAdminSettings(formData: FormData): Promise<ApiResponse<SiteSettings>> {
  formData.set('_method', 'put')
  return post<ApiResponse<SiteSettings>>('/admin/settings', formData)
}

/** Met à jour uniquement les modalités de collaboration (JSON). */
export async function updateCollaborationTerms(
  terms: CollaborationTerms,
): Promise<ApiResponse<SiteSettings>> {
  return put<ApiResponse<SiteSettings>>('/admin/settings', { collaboration_terms: terms })
}

/** Active ou masque une section du site public (JSON partiel). */
export async function updateSectionEnabled(
  section: SectionKey,
  enabled: boolean,
): Promise<ApiResponse<SiteSettings>> {
  return put<ApiResponse<SiteSettings>>('/admin/settings', {
    sections_enabled: { [section]: enabled },
  })
}
