import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import {
  createAdminSkill,
  deleteAdminSkill,
  fetchAdminSkills,
  fetchSkills,
  updateAdminSkill,
  type SkillPayload,
} from './api'

export function useSkills(category?: string) {
  return useQuery({
    queryKey: queryKeys.skills.list(category),
    queryFn: () => fetchSkills(category),
  })
}

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

function invalidateSkillQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.skills })
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard })
  void queryClient.invalidateQueries({ queryKey: queryKeys.skills.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.portfolio })
}

export function useAdminSkills() {
  return useQuery({
    queryKey: queryKeys.admin.skills,
    queryFn: fetchAdminSkills,
  })
}

export function useCreateAdminSkill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAdminSkill,
    onSuccess: () => invalidateSkillQueries(queryClient),
  })
}

export function useUpdateAdminSkill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SkillPayload }) =>
      updateAdminSkill(id, payload),
    onSuccess: () => invalidateSkillQueries(queryClient),
  })
}

export function useDeleteAdminSkill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAdminSkill,
    onSuccess: () => invalidateSkillQueries(queryClient),
  })
}
