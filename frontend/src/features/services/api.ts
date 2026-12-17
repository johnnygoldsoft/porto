import { get } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { Service } from '@/types/entities'

/** Services actifs ordonnés (`GET /services`). */
export async function fetchServices(): Promise<Service[]> {
  const response = await get<ApiResponse<Service[]>>('/services')
  return response.data
}
