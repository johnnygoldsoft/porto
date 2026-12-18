import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { queryKeys, type ProjectFilters } from '@/lib/query-keys'
import {
  createAdminProject,
  deleteAdminProject,
  deleteAdminProjectImage,
  fetchAdminProjects,
  fetchProject,
  fetchProjects,
  fetchTechnologies,
  setAdminProjectFeatured,
  setAdminProjectPublished,
  updateAdminProject,
  uploadAdminProjectImage,
  type AdminProjectFilters,
} from './api'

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

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

function invalidateProjectQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.projects.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard })
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.technologies })
  void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.portfolio })
}

/** Projets d'administration (brouillons inclus), filtrés et paginés. */
export function useAdminProjects(filters: AdminProjectFilters = {}) {
  return useQuery({
    queryKey: queryKeys.admin.projects.list(filters),
    queryFn: () => fetchAdminProjects(filters),
    placeholderData: (previousData) => previousData,
  })
}

/** Suggestions de technologies déjà utilisées par des projets. */
export function useAdminTechnologies() {
  return useQuery({
    queryKey: queryKeys.admin.technologies,
    queryFn: fetchTechnologies,
    staleTime: 5 * 60_000,
  })
}

export function useCreateAdminProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAdminProject,
    onSuccess: (response) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.projects.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard })
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.technologies })
      void queryClient.invalidateQueries({ queryKey: queryKeys.projects.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.portfolio })
      void queryClient.invalidateQueries({ queryKey: queryKeys.projects.detail(response.data.slug) })
    },
  })
}

export function useUpdateAdminProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: FormData }) =>
      updateAdminProject(id, formData),
    onSuccess: (response) => {
      queryClient.setQueryData(
        queryKeys.admin.projects.detail(response.data.id),
        response.data,
      )
      invalidateProjectQueries(queryClient)
    },
  })
}

export function useDeleteAdminProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAdminProject,
    onSuccess: () => invalidateProjectQueries(queryClient),
  })
}

export function usePublishAdminProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, isPublished }: { id: number; isPublished: boolean }) =>
      setAdminProjectPublished(id, isPublished),
    onSuccess: () => invalidateProjectQueries(queryClient),
  })
}

export function useFeatureAdminProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, isFeatured }: { id: number; isFeatured: boolean }) =>
      setAdminProjectFeatured(id, isFeatured),
    onSuccess: () => invalidateProjectQueries(queryClient),
  })
}

export function useUploadAdminProjectImage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ projectId, formData }: { projectId: number; formData: FormData }) =>
      uploadAdminProjectImage(projectId, formData),
    onSuccess: () => invalidateProjectQueries(queryClient),
  })
}

export function useDeleteAdminProjectImage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ projectId, imageId }: { projectId: number; imageId: number }) =>
      deleteAdminProjectImage(projectId, imageId),
    onSuccess: () => invalidateProjectQueries(queryClient),
  })
}
