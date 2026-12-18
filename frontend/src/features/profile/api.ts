import { get, post } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { Profile } from '@/types/entities'

/** Profil public (`GET /profile`). */
export async function fetchProfile(): Promise<Profile | null> {
  const response = await get<ApiResponse<Profile | null>>('/profile')
  return response.data
}

/** Profil complet côté administration (`GET /admin/profile`). */
export async function fetchAdminProfile(): Promise<Profile | null> {
  const response = await get<ApiResponse<Profile | null>>('/admin/profile')
  return response.data
}

/**
 * Met à jour le profil. Le `FormData` embarque `_method=put` car l'envoi de
 * fichiers (avatar, CV) impose un POST multipart.
 */
export async function updateProfile(formData: FormData): Promise<ApiResponse<Profile>> {
  formData.set('_method', 'put')
  return post<ApiResponse<Profile>>('/admin/profile', formData)
}
