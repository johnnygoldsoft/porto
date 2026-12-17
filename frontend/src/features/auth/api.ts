import { ApiError } from '@/lib/errors'
import { ensureCsrfCookie, get, post } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { LoginCredentials, User } from '@/types/entities'

/**
 * Administrateur actuellement connecté, ou `null` si la session est absente
 * (401 attendu quand personne n'est connecté).
 */
export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const response = await get<ApiResponse<User>>('/user')
    return response.data
  } catch (error) {
    if (error instanceof ApiError && error.isUnauthorized) {
      return null
    }

    throw error
  }
}

/** Connexion par session Sanctum (cookie + CSRF). */
export async function login(credentials: LoginCredentials): Promise<User> {
  await ensureCsrfCookie()
  const response = await post<ApiResponse<User>>('/login', credentials)
  return response.data
}

/** Déconnexion et invalidation de la session côté Laravel. */
export async function logout(): Promise<void> {
  await post<ApiResponse<null>>('/logout')
}
