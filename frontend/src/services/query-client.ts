import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/errors'

/**
 * Client TanStack Query partagé par l'application.
 * Les erreurs 4xx de l'API (validation, droits, ressource absente) ne sont
 * jamais réessayées automatiquement ; les erreurs réseau/serveur le sont 2 fois.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && [400, 401, 403, 404, 422, 429].includes(error.status)) {
          return false
        }

        return failureCount < 2
      },
    },
    mutations: {
      retry: false,
    },
  },
})
