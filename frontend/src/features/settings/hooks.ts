import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import type { CollaborationTerms, SiteSettings } from '@/types/entities'
import {
  fetchAdminSettings,
  updateAdminSettings,
  updateCollaborationTerms,
  updateSectionEnabled,
  type SectionKey,
} from './api'

function applySettings(queryClient: QueryClient, settings: SiteSettings): void {
  queryClient.setQueryData(queryKeys.admin.settings, settings)
  void queryClient.invalidateQueries({ queryKey: queryKeys.portfolio })
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard })
}

export function useAdminSettings() {
  return useQuery({
    queryKey: queryKeys.admin.settings,
    queryFn: fetchAdminSettings,
  })
}

export function useUpdateSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateAdminSettings,
    onSuccess: (response) => applySettings(queryClient, response.data),
  })
}

export function useUpdateCollaborationTerms() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (terms: CollaborationTerms) => updateCollaborationTerms(terms),
    onSuccess: (response) => applySettings(queryClient, response.data),
  })
}

export function useToggleSection() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ section, enabled }: { section: SectionKey; enabled: boolean }) =>
      updateSectionEnabled(section, enabled),
    onSuccess: (response) => applySettings(queryClient, response.data),
  })
}
