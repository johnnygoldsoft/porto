import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { fetchAdminProfile, fetchProfile, updateProfile } from './api'

export function useProfile() {
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: fetchProfile,
  })
}

/** Profil côté administration (mêmes données, session requise). */
export function useAdminProfile() {
  return useQuery({
    queryKey: queryKeys.admin.profile,
    queryFn: fetchAdminProfile,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (response) => {
      queryClient.setQueryData(queryKeys.admin.profile, response.data)
      void queryClient.invalidateQueries({ queryKey: queryKeys.portfolio })
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile })
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard })
    },
  })
}
