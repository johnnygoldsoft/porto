import type { ProjectFilters } from '@/lib/query-keys'
import { del, get, patch, post } from '@/services/api'
import type { ApiResponse, PaginatedResponse } from '@/types/api'
import type {
  AdminProject,
  Project,
  ProjectDetail,
  ProjectImage,
  Technology,
} from '@/types/entities'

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
  const response = await get<PaginatedResponse<Project>>('/projects', {
    params: buildProjectParams(filters),
  })
  return response
}

/** Fiche publique d'un projet publié (`GET /projects/{slug}`). */
export async function fetchProject(slug: string): Promise<ProjectDetail> {
  const response = await get<ApiResponse<ProjectDetail>>(`/projects/${encodeURIComponent(slug)}`)
  return response.data
}

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

export type AdminProjectStatus = 'all' | 'published' | 'draft'

export type AdminProjectFilters = {
  search?: string
  status?: AdminProjectStatus
  category?: string
  featured?: boolean
  page?: number
  perPage?: number
}

function buildAdminProjectParams(filters: AdminProjectFilters): QueryParams {
  const params: QueryParams = {}

  if (filters.search?.trim()) params.search = filters.search.trim()
  if (filters.status && filters.status !== 'all') params.status = filters.status
  if (filters.category) params.category = filters.category
  if (filters.featured !== undefined) params.featured = filters.featured ? 1 : 0
  if (filters.page && filters.page > 1) params.page = filters.page
  if (filters.perPage) params.per_page = filters.perPage

  return params
}

/** Tous les projets, brouillons inclus (`GET /admin/projects`). */
export async function fetchAdminProjects(
  filters: AdminProjectFilters = {},
): Promise<PaginatedResponse<AdminProject>> {
  return get<PaginatedResponse<AdminProject>>('/admin/projects', {
    params: buildAdminProjectParams(filters),
  })
}

/** Création d'un projet (`POST /admin/projects`, multipart). */
export async function createAdminProject(formData: FormData): Promise<ApiResponse<AdminProject>> {
  return post<ApiResponse<AdminProject>>('/admin/projects', formData)
}

/** Mise à jour d'un projet (`FormData` avec `_method=put`). */
export async function updateAdminProject(
  id: number,
  formData: FormData,
): Promise<ApiResponse<AdminProject>> {
  return post<ApiResponse<AdminProject>>(`/admin/projects/${id}`, formData)
}

/** Suppression définitive d'un projet et de ses médias. */
export async function deleteAdminProject(id: number): Promise<ApiResponse<null>> {
  return del<ApiResponse<null>>(`/admin/projects/${id}`)
}

/** Publie ou dépublie un projet. */
export async function setAdminProjectPublished(
  id: number,
  isPublished: boolean,
): Promise<ApiResponse<AdminProject>> {
  return patch<ApiResponse<AdminProject>>(`/admin/projects/${id}/publish`, {
    is_published: isPublished,
  })
}

/** Met en avant ou retire des mises en avant. */
export async function setAdminProjectFeatured(
  id: number,
  isFeatured: boolean,
): Promise<ApiResponse<AdminProject>> {
  return patch<ApiResponse<AdminProject>>(`/admin/projects/${id}/feature`, {
    is_featured: isFeatured,
  })
}

/** Ajoute une image à la galerie du projet (multipart). */
export async function uploadAdminProjectImage(
  projectId: number,
  formData: FormData,
): Promise<ApiResponse<ProjectImage>> {
  return post<ApiResponse<ProjectImage>>(`/admin/projects/${projectId}/images`, formData)
}

/** Supprime une image de la galerie. */
export async function deleteAdminProjectImage(
  projectId: number,
  imageId: number,
): Promise<ApiResponse<null>> {
  return del<ApiResponse<null>>(`/admin/projects/${projectId}/images/${imageId}`)
}

/** Technologies existantes, proposées comme suggestions (`GET /admin/technologies`). */
export async function fetchTechnologies(): Promise<Technology[]> {
  const response = await get<ApiResponse<Technology[]>>('/admin/technologies')
  return response.data
}
