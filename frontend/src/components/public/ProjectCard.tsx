import { ArrowRight, CalendarDays, CircleCheck, ImageOff, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Project } from '@/types/entities'

interface ProjectCardProps {
  project: Project
  className?: string
}

/** Carte de projet publié : couverture, statut, résumé, technologies et lien détail. */
export function ProjectCard({ project, className }: ProjectCardProps) {
  const detailUrl = `/projets/${project.slug}`

  return (
    <Card
      className={cn(
        'group h-full gap-0 overflow-hidden p-0 shadow-soft transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-primary/20 hover:shadow-lifted focus-within:-translate-y-1 focus-within:border-primary/20 focus-within:shadow-lifted motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0',
        className,
      )}
    >
      <div className="aspect-video w-full overflow-hidden border-b border-border bg-muted">
        {project.cover_image_url ? (
          <img
            src={project.cover_image_url}
            alt={`Couverture du projet ${project.title}`}
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div
            className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground"
            aria-hidden="true"
          >
            <ImageOff className="size-6" />
            <span className="text-xs font-medium uppercase tracking-wider">Aperçu indisponible</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          {project.category ? <Badge variant="secondary">{project.category}</Badge> : null}
          {project.is_featured ? (
            <Badge variant="outline" className="border-primary/25 bg-primary/5 text-primary">
              <Star className="fill-current" aria-hidden="true" />
              Mis en avant
            </Badge>
          ) : null}
          <Badge variant="outline" className="border-success/30 bg-success/10 text-success">
            <CircleCheck aria-hidden="true" />
            Publié
          </Badge>
        </div>

        <h3 className="text-lg leading-snug">
          <Link to={detailUrl} className="rounded-sm transition-colors duration-200 hover:text-primary">
            {project.title}
          </Link>
        </h3>

        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{project.excerpt}</p>

        {project.technologies.length > 0 ? (
          <ul
            className="flex flex-wrap gap-1.5 pt-1"
            aria-label={`Technologies du projet ${project.title}`}
          >
            {project.technologies.map((technology) => (
              <li key={technology.id}>
                <Badge variant="outline" className="font-normal text-muted-foreground">
                  {technology.name}
                </Badge>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 pt-3 text-sm">
          {project.project_date ? (
            <span className="inline-flex min-w-0 items-center gap-1.5 text-muted-foreground">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{project.project_date}</span>
            </span>
          ) : (
            <span />
          )}
          <Link
            to={detailUrl}
            className="inline-flex shrink-0 items-center gap-1 font-medium text-primary transition-colors duration-200 hover:text-primary/80"
            aria-label={`Voir le détail du projet ${project.title}`}
          >
            Voir le projet
            <ArrowRight
              className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </Card>
  )
}
