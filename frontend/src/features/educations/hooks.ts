import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import type { EducationType } from '@/types/entities'
import { fetchEducations } from './api'

export function useEducations(type?: EducationType) {
  return useQuery({
    queryKey: queryKeys.educations.list(type),
    queryFn: () => fetchEducations(type),
  })
}
