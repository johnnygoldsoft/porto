import axios from 'axios'

export type FieldErrors = Record<string, string[]>

interface ApiErrorOptions {
  status?: number
  fieldErrors?: FieldErrors
  payload?: unknown
}

/**
 * Erreur normalisée de l'API : toutes les erreurs (réseau, validation,
 * authentification, serveur) arrivent au code appelant sous cette forme.
 */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: FieldErrors
  readonly payload: unknown

  constructor(message: string, options: ApiErrorOptions = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = options.status ?? 0
    this.fieldErrors = options.fieldErrors ?? {}
    this.payload = options.payload
  }

  get isNetworkError(): boolean {
    return this.status === 0
  }

  get isValidationError(): boolean {
    return this.status === 422
  }

  get isUnauthorized(): boolean {
    return this.status === 401
  }

  get isForbidden(): boolean {
    return this.status === 403
  }

  get isNotFound(): boolean {
    return this.status === 404
  }

  get isRateLimited(): boolean {
    return this.status === 429
  }

  get isServerError(): boolean {
    return this.status >= 500
  }

  /** Premier message d'erreur d'un champ (utile pour react-hook-form). */
  firstError(field?: string): string | undefined {
    if (field) {
      return this.fieldErrors[field]?.[0]
    }

    return Object.values(this.fieldErrors)[0]?.[0]
  }
}

function fallbackMessageForStatus(status: number): string {
  switch (status) {
    case 401:
      return 'Vous devez être connecté pour accéder à cette ressource.'
    case 403:
      return "Vous n'avez pas les droits nécessaires pour effectuer cette action."
    case 404:
      return 'Ressource introuvable.'
    case 419:
      return 'Votre session a expiré. Veuillez recharger la page puis réessayer.'
    case 422:
      return 'Les données fournies sont invalides.'
    case 429:
      return 'Trop de tentatives. Veuillez réessayer dans quelques instants.'
    default:
      return status >= 500
        ? 'Une erreur serveur est survenue. Veuillez réessayer plus tard.'
        : 'Une erreur est survenue.'
  }
}

function extractFieldErrors(data: unknown): FieldErrors {
  if (typeof data !== 'object' || data === null || !('errors' in data)) {
    return {}
  }

  const rawErrors = (data as { errors?: unknown }).errors

  if (typeof rawErrors !== 'object' || rawErrors === null) {
    return {}
  }

  const fieldErrors: FieldErrors = {}

  for (const [field, messages] of Object.entries(rawErrors)) {
    if (Array.isArray(messages)) {
      fieldErrors[field] = messages.filter((message): message is string => typeof message === 'string')
    } else if (typeof messages === 'string') {
      fieldErrors[field] = [messages]
    }
  }

  return fieldErrors
}

function extractServerMessage(data: unknown, status: number): string | null {
  if (typeof data !== 'object' || data === null || !('message' in data)) {
    return null
  }

  const message = (data as { message?: unknown }).message

  if (typeof message !== 'string' || message.trim() === '') {
    return null
  }

  // Les messages par défaut de Laravel pour 401/403 sont en anglais : on leur
  // préfère un message français explicite.
  if (status === 401 && /unauthenticated/i.test(message)) {
    return null
  }

  if (status === 403 && /forbidden/i.test(message)) {
    return null
  }

  return message
}

/** Convertit n'importe quelle erreur (Axios, Error, inconnue) en `ApiError`. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error
  }

  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return new ApiError('Le serveur met trop de temps à répondre. Veuillez réessayer.', { status: 0 })
    }

    const response = error.response

    if (!response) {
      return new ApiError(
        "Impossible de joindre le serveur. Vérifiez votre connexion et que l'API est démarrée.",
        { status: 0 },
      )
    }

    const status = response.status
    const payload: unknown = response.data
    const message = extractServerMessage(payload, status) ?? fallbackMessageForStatus(status)

    return new ApiError(message, {
      status,
      fieldErrors: extractFieldErrors(payload),
      payload,
    })
  }

  if (error instanceof Error) {
    return new ApiError(error.message)
  }

  return new ApiError('Une erreur inattendue est survenue.')
}

/** Message lisible à afficher pour n'importe quelle erreur. */
export function getErrorMessage(error: unknown): string {
  return toApiError(error).message
}
