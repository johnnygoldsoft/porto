import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { fetchPortfolio } from './api'

/** Toutes les données publiques du portfolio (cache partagé). */
export function usePortfolio() {
  return useQuery({
    queryKey: queryKeys.portfolio,
    queryFn: fetchPortfolio,
  })
}

/** Paramètres publics du site, dérivés du cache portfolio. */
export function usePublicSettings() {
  return useQuery({
    queryKey: queryKeys.portfolio,
    queryFn: fetchPortfolio,
    select: (data) => data.settings,
  })
}
