import { del, get, post } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { Education, EducationType } from '@/types/entities'

/** Formations et certifications, éventuellement filtrées par type (`GET /educations`). */
export async function fetchEducations(type?: EducationType): Promise<Education[]> {
  const response = await get<ApiResponse<Education[]>>('/educations', {
    params: type ? { type } : undefined,
  })
  return response.data
}

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

/** Formations et certifications (`GET /admin/educations`). */
export async function fetchAdminEducations(): Promise<Education[]> {
  const response = await get<ApiResponse<Education[]>>('/admin/educations')
  return response.data
}

/** Création (`FormData` multipart pour le justificatif éventuel). */
export async function createAdminEducation(formData: FormData): Promise<ApiResponse<Education>> {
  return post<ApiResponse<Education>>('/admin/educations', formData)
}

/** Mise à jour (`FormData` avec `_method=put`). */
export async function updateAdminEducation(
  id: number,
  formData: FormData,
): Promise<ApiResponse<Education>> {
  return post<ApiResponse<Education>>(`/admin/educations/${id}`, formData)
}

export async function deleteAdminEducation(id: number): Promise<ApiResponse<null>> {
  return del<ApiResponse<null>>(`/admin/educations/${id}`)
}
