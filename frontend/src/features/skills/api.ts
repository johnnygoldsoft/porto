import { del, get, post, put } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { AdminSkill, Skill } from '@/types/entities'

/** Compétences actives, éventuellement filtrées par catégorie (`GET /skills`). */
export async function fetchSkills(category?: string): Promise<Skill[]> {
  const response = await get<ApiResponse<Skill[]>>('/skills', {
    params: category ? { category } : undefined,
  })
  return response.data
}

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

export type SkillPayload = {
  name: string
  category: string
  icon: string | null
  proficiency: string | null
  is_active: boolean
  sort_order: number
}

/** Toutes les compétences, actives et inactives (`GET /admin/skills`). */
export async function fetchAdminSkills(): Promise<AdminSkill[]> {
  const response = await get<ApiResponse<AdminSkill[]>>('/admin/skills')
  return response.data
}

export async function createAdminSkill(payload: SkillPayload): Promise<ApiResponse<AdminSkill>> {
  return post<ApiResponse<AdminSkill>>('/admin/skills', payload)
}

export async function updateAdminSkill(
  id: number,
  payload: SkillPayload,
): Promise<ApiResponse<AdminSkill>> {
  return put<ApiResponse<AdminSkill>>(`/admin/skills/${id}`, payload)
}

export async function deleteAdminSkill(id: number): Promise<ApiResponse<null>> {
  return del<ApiResponse<null>>(`/admin/skills/${id}`)
}
