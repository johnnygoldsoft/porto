import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import type { EducationType } from '@/types/entities'
import {
  createAdminEducation,
  deleteAdminEducation,
  fetchAdminEducations,
  fetchEducations,
  updateAdminEducation,
} from './api'

export function useEducations(type?: EducationType) {
  return useQuery({
    queryKey: queryKeys.educations.list(type),
    queryFn: () => fetchEducations(type),
  })
}

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

function invalidateEducationQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.educations })
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard })
  void queryClient.invalidateQueries({ queryKey: queryKeys.educations.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.portfolio })
}

export function useAdminEducations() {
  return useQuery({
    queryKey: queryKeys.admin.educations,
    queryFn: fetchAdminEducations,
  })
}

export function useCreateAdminEducation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAdminEducation,
    onSuccess: () => invalidateEducationQueries(queryClient),
  })
}

export function useUpdateAdminEducation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: FormData }) =>
      updateAdminEducation(id, formData),
    onSuccess: () => invalidateEducationQueries(queryClient),
  })
}

export function useDeleteAdminEducation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAdminEducation,
    onSuccess: () => invalidateEducationQueries(queryClient),
  })
}
