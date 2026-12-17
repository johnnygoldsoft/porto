import type { EducationType } from '@/types/entities'

export interface ProjectFilters {
  category?: string
  technology?: string
  featured?: boolean
  search?: string
  page?: number
  perPage?: number
}

/**
 * Clés de requête TanStack Query centralisées.
 * Les clés admin sont regroupées sous `['admin', ...]` pour pouvoir tout
 * invalider ou vider après une connexion / déconnexion.
 */
export const queryKeys = {
  portfolio: ['portfolio'] as const,
  profile: ['profile'] as const,
  projects: {
    all: ['projects'] as const,
    list: (filters: ProjectFilters = {}) => ['projects', 'list', filters] as const,
    detail: (slug: string) => ['projects', 'detail', slug] as const,
  },
  skills: {
    all: ['skills'] as const,
    list: (category?: string) => ['skills', 'list', category ?? null] as const,
  },
  experiences: ['experiences'] as const,
  educations: {
    all: ['educations'] as const,
    list: (type?: EducationType) => ['educations', 'list', type ?? null] as const,
  },
  services: ['services'] as const,
  auth: {
    user: ['auth', 'user'] as const,
  },
  admin: {
    root: ['admin'] as const,
    dashboard: ['admin', 'dashboard'] as const,
    profile: ['admin', 'profile'] as const,
    projects: {
      all: ['admin', 'projects'] as const,
      list: (filters: Record<string, unknown> = {}) => ['admin', 'projects', 'list', filters] as const,
      detail: (id: number) => ['admin', 'projects', 'detail', id] as const,
    },
    skills: ['admin', 'skills'] as const,
    experiences: ['admin', 'experiences'] as const,
    educations: ['admin', 'educations'] as const,
    services: ['admin', 'services'] as const,
    technologies: ['admin', 'technologies'] as const,
    messages: {
      all: ['admin', 'messages'] as const,
      list: (filters: Record<string, unknown> = {}) => ['admin', 'messages', 'list', filters] as const,
      detail: (id: number) => ['admin', 'messages', 'detail', id] as const,
    },
    settings: ['admin', 'settings'] as const,
  },
} as const
