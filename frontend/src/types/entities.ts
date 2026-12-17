import type { PaginationMeta } from './api'

/* -------------------------------------------------------------------------- */
/* Authentification                                                           */
/* -------------------------------------------------------------------------- */

export type UserRole = 'admin' | 'user'

/** Compte administrateur renvoyé par `/api/v1/user` et `/api/v1/login`. */
export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  created_at: string | null
}

export interface LoginCredentials {
  email: string
  password: string
}

/* -------------------------------------------------------------------------- */
/* Profil                                                                     */
/* -------------------------------------------------------------------------- */

export interface Profile {
  id: number
  full_name: string
  professional_name: string
  brand_name: string
  headline: string
  short_bio: string
  biography: string
  location: string
  timezone: string
  email_public: string
  phone_public: string
  availability: string
  avatar_url: string | null
  cv_url: string | null
  github_url: string | null
  linkedin_url: string | null
  website_url: string | null
  seo_title: string | null
  seo_description: string | null
  updated_at: string | null
}

/* -------------------------------------------------------------------------- */
/* Compétences                                                                */
/* -------------------------------------------------------------------------- */

export interface Skill {
  id: number
  name: string
  category: string
  icon: string | null
  proficiency: string | null
  sort_order: number
}

export interface AdminSkill extends Skill {
  is_active: boolean
  created_at: string | null
  updated_at: string | null
}

/* -------------------------------------------------------------------------- */
/* Expériences                                                                */
/* -------------------------------------------------------------------------- */

export interface Experience {
  id: number
  position: string
  organization: string
  location: string | null
  contract_type: string | null
  description: string | null
  /** Date ISO `YYYY-MM-DD`. */
  start_date: string | null
  /** Date ISO `YYYY-MM-DD`, `null` pour un poste en cours. */
  end_date: string | null
  is_current: boolean
  sort_order: number
}

/* -------------------------------------------------------------------------- */
/* Formations et certifications                                               */
/* -------------------------------------------------------------------------- */

export type EducationType = 'education' | 'certification'

export interface Education {
  id: number
  type: EducationType
  title: string
  institution: string | null
  description: string | null
  start_date: string | null
  end_date: string | null
  document_url: string | null
  sort_order: number
}

/* -------------------------------------------------------------------------- */
/* Services                                                                   */
/* -------------------------------------------------------------------------- */

export interface Service {
  id: number
  title: string
  slug: string
  description: string
  icon: string | null
  sort_order: number
}

export interface AdminService extends Service {
  is_active: boolean
  created_at: string | null
  updated_at: string | null
}

/* -------------------------------------------------------------------------- */
/* Projets                                                                    */
/* -------------------------------------------------------------------------- */

export interface Technology {
  id: number
  name: string
  slug: string
}

export interface ProjectImage {
  id: number
  url: string | null
  alt_text: string | null
  sort_order: number
}

/** Projet tel qu'exposé dans les listes publiques. */
export interface Project {
  id: number
  title: string
  slug: string
  excerpt: string
  category: string | null
  cover_image_url: string | null
  project_date: string | null
  is_featured: boolean
  demo_url: string | null
  repository_url: string | null
  technologies: Technology[]
  published_at: string | null
}

/** Projet détaillé renvoyé par `/api/v1/projects/{slug}`. */
export interface ProjectDetail extends Project {
  description: string
  gallery: ProjectImage[]
  meta_title: string | null
  meta_description: string | null
  created_at: string | null
  updated_at: string | null
}

/** Projet côté administration (brouillons inclus). */
export interface AdminProject {
  id: number
  title: string
  slug: string
  excerpt: string
  description: string
  category: string | null
  cover_image_url: string | null
  gallery: ProjectImage[]
  project_date: string | null
  is_featured: boolean
  is_published: boolean
  sort_order: number
  demo_url: string | null
  repository_url: string | null
  meta_title: string | null
  meta_description: string | null
  technologies: Technology[]
  published_at: string | null
  created_at: string | null
  updated_at: string | null
}

/* -------------------------------------------------------------------------- */
/* Messages de contact                                                        */
/* -------------------------------------------------------------------------- */

export interface ContactMessage {
  id: number
  name: string
  email: string
  subject: string
  message: string
  is_read: boolean
  read_at: string | null
  archived_at: string | null
  created_at: string | null
  updated_at: string | null
}

export interface ContactPayload {
  name: string
  email: string
  subject: string
  message: string
  /** Honeypot anti-spam : doit rester vide pour un humain. */
  website?: string
}

/* -------------------------------------------------------------------------- */
/* Paramètres du site                                                         */
/* -------------------------------------------------------------------------- */

export interface SectionsEnabled {
  about: boolean
  skills: boolean
  experiences: boolean
  educations: boolean
  projects: boolean
  services: boolean
  contact: boolean
}

export interface CollaborationTerms {
  delays: string | null
  delivery: string | null
  warranty: string | null
  payment: string | null
}

export interface SiteSettings {
  site_name: string
  accent_color: string
  seo_global_title: string
  seo_global_description: string
  sections_enabled: SectionsEnabled
  collaboration_terms: CollaborationTerms
  footer_text: string
  logo_path: string | null
  logo_url: string | null
  favicon_path: string | null
  favicon_url: string | null
}

/* -------------------------------------------------------------------------- */
/* Agrégats                                                                   */
/* -------------------------------------------------------------------------- */

/** Réponse de `GET /api/v1/portfolio` : toutes les sections publiques. */
export interface PortfolioData {
  profile: Profile | null
  skills: Skill[]
  experiences: Experience[]
  educations: Education[]
  services: Service[]
  projects: Project[]
  settings: SiteSettings
}

/** Compteurs et listes récentes de `GET /api/v1/admin/dashboard`. */
export interface DashboardData {
  projects: {
    total: number
    published: number
    drafts: number
  }
  experiences: number
  educations: number
  skills: {
    total: number
    active: number
  }
  services: {
    total: number
    active: number
  }
  messages: {
    total: number
    unread: number
    archived: number
  }
  recent_messages: ContactMessage[]
  recent_projects: AdminProject[]
}

/* -------------------------------------------------------------------------- */
/* Listes paginées                                                            */
/* -------------------------------------------------------------------------- */

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
}
