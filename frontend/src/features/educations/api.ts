import { get } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { Education, EducationType } from '@/types/entities'

/** Formations et certifications, éventuellement filtrées par type (`GET /educations`). */
export async function fetchEducations(type?: EducationType): Promise<Education[]> {
  const response = await get<ApiResponse<Education[]>>('/educations', {
    params: type ? { type } : undefined,
  })
  return response.data
}
