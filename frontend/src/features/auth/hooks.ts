import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { fetchCurrentUser, login, logout } from './api'
import type { LoginCredentials } from '@/types/entities'

/** Session administrateur courante (interrogée une fois au démarrage). */
export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.user,
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60_000,
    retry: false,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => login(credentials),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.user, user)
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.root })
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.auth.user, null)
      queryClient.removeQueries({ queryKey: queryKeys.admin.root })
    },
  })
}
