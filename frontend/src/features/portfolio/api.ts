import { get } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { PortfolioData } from '@/types/entities'

/** Récupère toutes les sections publiques en une requête (`GET /portfolio`). */
export async function fetchPortfolio(): Promise<PortfolioData> {
  const response = await get<ApiResponse<PortfolioData>>('/portfolio')
  return response.data
}
