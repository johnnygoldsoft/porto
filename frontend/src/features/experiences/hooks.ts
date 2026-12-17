import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { fetchExperiences } from './api'

export function useExperiences() {
  return useQuery({
    queryKey: queryKeys.experiences,
    queryFn: fetchExperiences,
  })
}
