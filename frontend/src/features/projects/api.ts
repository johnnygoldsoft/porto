import type { ProjectFilters } from '@/lib/query-keys'
import { get } from '@/services/api'
import type { ApiResponse, PaginatedResponse } from '@/types/api'
import type { Project, ProjectDetail } from '@/types/entities'

type QueryParams = Record<string, string | number | boolean>

/** Convertit les filtres de l'interface en paramètres acceptés par l'API. */
export function buildProjectParams(filters: ProjectFilters): QueryParams {
  const params: QueryParams = {}

  if (filters.category) params.category = filters.category
  if (filters.technology) params.technology = filters.technology
  if (filters.featured !== undefined) params.featured = filters.featured ? 1 : 0
  if (filters.search?.trim()) params.search = filters.search.trim()
  if (filters.page && filters.page > 1) params.page = filters.page
  if (filters.perPage) params.per_page = filters.perPage

  return params
}

/** Liste paginée des projets publiés (`GET /projects`). */
export async function fetchProjects(filters: ProjectFilters = {}): Promise<PaginatedResponse<Project>> {
  return get<PaginatedResponse<Project>>('/projects', { params: buildProjectParams(filters) })
}

/** Détail d'un projet publié (`GET /projects/{slug}`). */
export async function fetchProject(slug: string): Promise<ProjectDetail> {
  const response = await get<ApiResponse<ProjectDetail>>(`/projects/${encodeURIComponent(slug)}`)
  return response.data
}
