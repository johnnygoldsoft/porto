import { useQuery } from '@tanstack/react-query'
import { queryKeys, type ProjectFilters } from '@/lib/query-keys'
import { fetchProject, fetchProjects } from './api'

export function useProjects(filters: ProjectFilters = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: queryKeys.projects.list(filters),
    queryFn: () => fetchProjects(filters),
    placeholderData: (previousData) => previousData,
    enabled: options.enabled ?? true,
  })
}

export function useProject(slug: string) {
  return useQuery({
    queryKey: queryKeys.projects.detail(slug),
    queryFn: () => fetchProject(slug),
    enabled: slug.length > 0,
  })
}
