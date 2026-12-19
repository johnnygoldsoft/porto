import { CalendarDays, ExternalLink, Globe, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GitHubIcon } from '@/components/shared/SocialIcons'
import type { ProjectPreviewData } from '@/features/projects/preview'
import { RichText } from '@/components/shared/RichText'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatPeriodDate, isSafeHttpUrl } from '@/lib/format'

interface ProjectPreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: ProjectPreviewData
}

/**
 * Aperçu d'un projet avant publication : reprend les éléments clés de la
 * fiche publique (couverture, badges, résumé, description, technologies, SEO).
 */
export function ProjectPreviewDialog({ open, onOpenChange, data }: ProjectPreviewDialogProps) {
  const title = data.title.trim() || 'Titre du projet'
  const category = data.category?.trim()
  const dateLabel = formatPeriodDate(data.projectDate)
  const publicSlug = data.slug?.trim()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Aperçu du projet</DialogTitle>
          <DialogDescription>
            Aperçu indicatif du rendu public. La mise en page finale peut varier légèrement.
          </DialogDescription>
        </DialogHeader>

        <article className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-soft">
          <div className="flex flex-wrap items-center gap-2">
            {category ? <Badge variant="secondary">{category}</Badge> : null}
            {data.isFeatured ? (
              <Badge variant="outline">
                <Star className="fill-current" aria-hidden="true" />À la une
              </Badge>
            ) : null}
            {data.isPublished ? (
              <Badge className="border-success/25 bg-success/10 text-success">Publié</Badge>
            ) : (
              <Badge className="border-warning/25 bg-warning/10 text-warning">Brouillon</Badge>
            )}
            {dateLabel ? (
              <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                {dateLabel}
              </span>
            ) : null}
          </div>

          {data.coverUrl ? (
            <img
              src={data.coverUrl}
              alt={`Image de couverture de ${title}`}
              loading="lazy"
              decoding="async"
              className="aspect-[16/9] w-full rounded-lg border border-border object-cover"
            />
          ) : (
            <div className="flex aspect-[16/9] items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 text-sm text-muted-foreground">
              Aucune image de couverture
            </div>
          )}

          <div className="space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
            {data.excerpt.trim() ? (
              <p className="text-base text-muted-foreground">{data.excerpt.trim()}</p>
            ) : (
              <p className="text-sm text-muted-foreground italic">Le résumé apparaîtra ici.</p>
            )}
          </div>

          {data.technologies.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {data.technologies.map((technology) => (
                <Badge key={technology} variant="outline">
                  {technology}
                </Badge>
              ))}
            </div>
          ) : null}

          {data.description.trim() ? (
            <RichText content={data.description} />
          ) : (
            <p className="text-sm text-muted-foreground italic">La description apparaîtra ici.</p>
          )}

          {isSafeHttpUrl(data.demoUrl) || isSafeHttpUrl(data.repositoryUrl) ? (
            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              {isSafeHttpUrl(data.demoUrl) ? (
                <Button asChild size="sm" variant="outline">
                  <a href={data.demoUrl} target="_blank" rel="noopener noreferrer">
                    <Globe aria-hidden="true" />
                    Voir la démo
                  </a>
                </Button>
              ) : null}
              {isSafeHttpUrl(data.repositoryUrl) ? (
                <Button asChild size="sm" variant="outline">
                  <a href={data.repositoryUrl} target="_blank" rel="noopener noreferrer">
                    <GitHubIcon aria-hidden="true" />
                    Code source
                  </a>
                </Button>
              ) : null}
            </div>
          ) : null}
        </article>

        {data.metaTitle?.trim() || data.metaDescription?.trim() ? (
          <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm">
            <p className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Métadonnées SEO
            </p>
            <p className="font-medium text-foreground">
              {data.metaTitle?.trim() || title}
            </p>
            {data.metaDescription?.trim() ? (
              <p className="mt-1 text-muted-foreground">{data.metaDescription.trim()}</p>
            ) : null}
          </div>
        ) : null}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Fermer l&apos;aperçu
          </Button>
          {data.isPublished && publicSlug ? (
            <Button asChild>
              <Link to={`/projets/${publicSlug}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink aria-hidden="true" />
                Voir sur le site
              </Link>
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
