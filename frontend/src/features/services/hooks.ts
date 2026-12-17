import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { fetchServices } from './api'

export function useServices() {
  return useQuery({
    queryKey: queryKeys.services,
    queryFn: fetchServices,
  })
}
