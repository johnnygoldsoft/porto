import { del, get, post, put } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { Experience } from '@/types/entities'

/** Expériences professionnelles ordonnées (`GET /experiences`). */
export async function fetchExperiences(): Promise<Experience[]> {
  const response = await get<ApiResponse<Experience[]>>('/experiences')
  return response.data
}

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

export type ExperiencePayload = {
  position: string
  organization: string
  location: string | null
  contract_type: string | null
  description: string | null
  start_date: string
  end_date: string | null
  is_current: boolean
  sort_order: number
}

/** Toutes les expériences (`GET /admin/experiences`). */
export async function fetchAdminExperiences(): Promise<Experience[]> {
  const response = await get<ApiResponse<Experience[]>>('/admin/experiences')
  return response.data
}

export async function createAdminExperience(
  payload: ExperiencePayload,
): Promise<ApiResponse<Experience>> {
  return post<ApiResponse<Experience>>('/admin/experiences', payload)
}

export async function updateAdminExperience(
  id: number,
  payload: ExperiencePayload,
): Promise<ApiResponse<Experience>> {
  return put<ApiResponse<Experience>>(`/admin/experiences/${id}`, payload)
}

export async function deleteAdminExperience(id: number): Promise<ApiResponse<null>> {
  return del<ApiResponse<null>>(`/admin/experiences/${id}`)
}
