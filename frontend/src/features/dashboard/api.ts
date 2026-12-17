import { get } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { DashboardData } from '@/types/entities'

/** Indicateurs et contenus récents du tableau de bord admin. */
export async function fetchDashboard(): Promise<DashboardData> {
  const response = await get<ApiResponse<DashboardData>>('/admin/dashboard')
  return response.data
}
