import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import {
  deleteAdminMessage,
  fetchAdminMessages,
  setAdminMessageArchived,
  setAdminMessageRead,
  type AdminMessageFilters,
} from './api'

function invalidateMessageQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.messages.all })
  void queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard })
}

export function useAdminMessages(filters: AdminMessageFilters = {}) {
  return useQuery({
    queryKey: queryKeys.admin.messages.list(filters),
    queryFn: () => fetchAdminMessages(filters),
    placeholderData: (previousData) => previousData,
  })
}

export function useMarkAdminMessageRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, isRead }: { id: number; isRead: boolean }) =>
      setAdminMessageRead(id, isRead),
    onSuccess: () => invalidateMessageQueries(queryClient),
  })
}

export function useArchiveAdminMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, archived }: { id: number; archived: boolean }) =>
      setAdminMessageArchived(id, archived),
    onSuccess: () => invalidateMessageQueries(queryClient),
  })
}

export function useDeleteAdminMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAdminMessage,
    onSuccess: () => invalidateMessageQueries(queryClient),
  })
}
