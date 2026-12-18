import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import {
  createAdminExperience,
  deleteAdminExperience,
  fetchAdminExperiences,
  fetchExperiences,
  updateAdminExperience,
  type ExperiencePayload,
} from './api'

export function useExperiences() {
  return useQuery({
    queryKey: queryKeys.experiences,
    queryFn: fetchExperiences,
  })
}

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

function invalidateExperienceQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.experiences })
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard })
  void queryClient.invalidateQueries({ queryKey: queryKeys.experiences })
  void queryClient.invalidateQueries({ queryKey: queryKeys.portfolio })
}

export function useAdminExperiences() {
  return useQuery({
    queryKey: queryKeys.admin.experiences,
    queryFn: fetchAdminExperiences,
  })
}

export function useCreateAdminExperience() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAdminExperience,
    onSuccess: () => invalidateExperienceQueries(queryClient),
  })
}

export function useUpdateAdminExperience() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ExperiencePayload }) =>
      updateAdminExperience(id, payload),
    onSuccess: () => invalidateExperienceQueries(queryClient),
  })
}

export function useDeleteAdminExperience() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAdminExperience,
    onSuccess: () => invalidateExperienceQueries(queryClient),
  })
}
