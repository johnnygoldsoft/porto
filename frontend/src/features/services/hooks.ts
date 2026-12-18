import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import {
  createAdminService,
  deleteAdminService,
  fetchAdminServices,
  fetchServices,
  updateAdminService,
  type ServicePayload,
} from './api'

export function useServices() {
  return useQuery({
    queryKey: queryKeys.services,
    queryFn: fetchServices,
  })
}

/* -------------------------------------------------------------------------- */
/* Administration                                                             */
/* -------------------------------------------------------------------------- */

function invalidateServiceQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.services })
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard })
  void queryClient.invalidateQueries({ queryKey: queryKeys.services })
  void queryClient.invalidateQueries({ queryKey: queryKeys.portfolio })
}

export function useAdminServices() {
  return useQuery({
    queryKey: queryKeys.admin.services,
    queryFn: fetchAdminServices,
  })
}

export function useCreateAdminService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createAdminService,
    onSuccess: () => invalidateServiceQueries(queryClient),
  })
}

export function useUpdateAdminService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ServicePayload }) =>
      updateAdminService(id, payload),
    onSuccess: () => invalidateServiceQueries(queryClient),
  })
}

export function useDeleteAdminService() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAdminService,
    onSuccess: () => invalidateServiceQueries(queryClient),
  })
}
