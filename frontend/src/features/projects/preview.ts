import type { AdminProject } from '@/types/entities'

/** Données nécessaires à l'aperçu d'un projet (formulaire ou liste admin). */
export interface ProjectPreviewData {
  title: string
  slug: string | null
  category: string | null
  excerpt: string
  description: string
  coverUrl: string | null
  technologies: string[]
  projectDate: string | null
  isFeatured: boolean
  isPublished: boolean
  demoUrl: string | null
  repositoryUrl: string | null
  metaTitle: string | null
  metaDescription: string | null
}

/** Convertit un projet d'administration en données d'aperçu. */
export function projectToPreviewData(project: AdminProject): ProjectPreviewData {
  return {
    title: project.title,
    slug: project.slug,
    category: project.category,
    excerpt: project.excerpt,
    description: project.description,
    coverUrl: project.cover_image_url,
    technologies: project.technologies.map((technology) => technology.name),
    projectDate: project.project_date,
    isFeatured: project.is_featured,
    isPublished: project.is_published,
    demoUrl: project.demo_url,
    repositoryUrl: project.repository_url,
    metaTitle: project.meta_title,
    metaDescription: project.meta_description,
  }
}
