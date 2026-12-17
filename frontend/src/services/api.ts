import axios, { type AxiosRequestConfig } from 'axios'
import { toApiError } from '@/lib/errors'

const configuredUrl = import.meta.env.VITE_API_URL?.trim()
const DEFAULT_API_URL = 'http://127.0.0.1:8000/api/v1'

/** URL de base de l'API (sans slash final), ex. `http://127.0.0.1:8000/api/v1`. */
export const API_URL = (configuredUrl && configuredUrl.length > 0 ? configuredUrl : DEFAULT_API_URL).replace(/\/+$/, '')

/** Origine du serveur Laravel (pour le cookie CSRF Sanctum). */
export const API_ORIGIN = new URL(API_URL).origin

export const CSRF_COOKIE_URL = `${API_ORIGIN}/sanctum/csrf-cookie`

const plainHttp = axios.create({
  withCredentials: true,
  headers: { Accept: 'application/json' },
  timeout: 15_000,
})

let csrfRequest: Promise<void> | null = null

/**
 * Récupère le cookie `XSRF-TOKEN` auprès de Sanctum.
 * Le résultat est mémorisé pour éviter un appel à chaque requête.
 */
export function ensureCsrfCookie(force = false): Promise<void> {
  if (!force && csrfRequest) {
    return csrfRequest
  }

  csrfRequest = plainHttp
    .get(CSRF_COOKIE_URL, { withXSRFToken: true })
    .then(() => undefined)
    .catch((error: unknown) => {
      csrfRequest = null
      throw toApiError(error)
    })

  return csrfRequest
}

/**
 * Client HTTP centralisé.
 * - `withCredentials` : envoie les cookies de session Sanctum.
 * - `withXSRFToken` : ajoute automatiquement l'en-tête `X-XSRF-TOKEN`.
 */
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  timeout: 20_000,
})

// Toute mutation (POST/PUT/PATCH/DELETE) s'assure d'abord que le cookie CSRF existe.
api.interceptors.request.use(async (config) => {
  const method = (config.method ?? 'get').toLowerCase()

  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    try {
      await ensureCsrfCookie()
    } catch {
      // L'erreur réelle sera remontée par la requête elle-même.
    }
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 419) {
      // Jeton CSRF expiré ou session renouvelée : on récupérera un nouveau cookie.
      csrfRequest = null
    }

    return Promise.reject(toApiError(error))
  },
)

/** Requête GET typée qui renvoie directement le corps de la réponse. */
export async function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await api.get<T>(url, config)
  return response.data
}

/** Requête POST typée qui renvoie directement le corps de la réponse. */
export async function post<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const response = await api.post<T>(url, body, config)
  return response.data
}

/** Requête PUT typée qui renvoie directement le corps de la réponse. */
export async function put<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const response = await api.put<T>(url, body, config)
  return response.data
}

/** Requête PATCH typée qui renvoie directement le corps de la réponse. */
export async function patch<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const response = await api.patch<T>(url, body, config)
  return response.data
}

/** Requête DELETE typée qui renvoie directement le corps de la réponse. */
export async function del<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await api.delete<T>(url, config)
  return response.data
}
