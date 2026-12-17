import { get } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { Experience } from '@/types/entities'

/** Expériences professionnelles ordonnées (`GET /experiences`). */
export async function fetchExperiences(): Promise<Experience[]> {
  const response = await get<ApiResponse<Experience[]>>('/experiences')
  return response.data
}
