import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { fetchSkills } from './api'

export function useSkills(category?: string) {
  return useQuery({
    queryKey: queryKeys.skills.list(category),
    queryFn: () => fetchSkills(category),
  })
}
