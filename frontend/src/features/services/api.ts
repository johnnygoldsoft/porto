import { del, get, post, put } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { AdminService, Service } from '@/types/entities'

/** Services actifs ordonnés (`GET /services`). */
export async function fetchServices(): Promise<Service[]> {
  const response = await get<ApiResponse<Service[]>>('/services')
  return response.data
}

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

export type ServicePayload = {
  title: string
  slug: string | null
  description: string
  icon: string | null
  is_active: boolean
  sort_order: number
}

/** Tous les services, actifs et inactifs (`GET /admin/services`). */
export async function fetchAdminServices(): Promise<AdminService[]> {
  const response = await get<ApiResponse<AdminService[]>>('/admin/services')
  return response.data
}

export async function createAdminService(payload: ServicePayload): Promise<ApiResponse<AdminService>> {
  return post<ApiResponse<AdminService>>('/admin/services', payload)
}

export async function updateAdminService(
  id: number,
  payload: ServicePayload,
): Promise<ApiResponse<AdminService>> {
  return put<ApiResponse<AdminService>>(`/admin/services/${id}`, payload)
}

export async function deleteAdminService(id: number): Promise<ApiResponse<null>> {
  return del<ApiResponse<null>>(`/admin/services/${id}`)
}
