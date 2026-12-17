import { get } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { Profile } from '@/types/entities'

/** Profil public (`GET /profile`). */
export async function fetchProfile(): Promise<Profile | null> {
  const response = await get<ApiResponse<Profile | null>>('/profile')
  return response.data
}
