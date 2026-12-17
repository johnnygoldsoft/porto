/** Enveloppe standard des réponses de l'API (`{ data, message }`). */
export interface ApiResponse<T> {
  data: T
  message: string
}

/** Lien de pagination Laravel (`links` de premier niveau). */
export interface PaginationLinks {
  first: string | null
  last: string | null
  prev: string | null
  next: string | null
}

/** Lien de la liste `meta.links` (pages numérotées). */
export interface PaginationLink {
  url: string | null
  label: string
  active: boolean
}

/** Métadonnées de pagination renvoyées par Laravel. */
export interface PaginationMeta {
  current_page: number
  from: number | null
  last_page: number
  links: PaginationLink[]
  path: string
  per_page: number
  to: number | null
  total: number
}

/** Réponse paginée : `{ data, links, meta, message }`. */
export interface PaginatedResponse<T> {
  data: T[]
  links: PaginationLinks
  meta: PaginationMeta
  message: string
}

/** Corps d'une erreur de validation Laravel (HTTP 422). */
export interface ValidationErrorPayload {
  message: string
  errors: Record<string, string[]>
}
