import { get } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { Skill } from '@/types/entities'

/** Compétences actives, éventuellement filtrées par catégorie (`GET /skills`). */
export async function fetchSkills(category?: string): Promise<Skill[]> {
  const response = await get<ApiResponse<Skill[]>>('/skills', {
    params: category ? { category } : undefined,
  })
  return response.data
}
