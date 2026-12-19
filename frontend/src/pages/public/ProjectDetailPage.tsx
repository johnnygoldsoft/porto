import {
  ArrowLeft,
  CalendarDays,
  CircleCheck,
  ExternalLink,
  Star,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { QueryError } from '@/components/feedback/QueryError'
import { CtaBanner } from '@/components/public/CtaBanner'
import { RichText } from '@/components/shared/RichText'
import { Reveal } from '@/components/shared/Reveal'
import { SectionDisabled } from '@/components/shared/SectionDisabled'
import { GitHubIcon } from '@/components/shared/SocialIcons'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortfolio } from '@/features/portfolio/hooks'
import { useProject } from '@/features/projects/hooks'
import { usePageMeta } from '@/hooks/use-page-meta'
import { FALLBACK_SITE_NAME } from '@/lib/constants'
import { toApiError } from '@/lib/errors'
import { formatLongDate, isSafeHttpUrl } from '@/lib/format'
import { isSectionEnabled } from '@/lib/sections'
import { buildProjectJsonLd } from '@/lib/structured-data'
import type { ProjectImage } from '@/types/entities'

function ProjectDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Chargement du projet">
      <div className="border-b border-border bg-card">
        <div className="container-page space-y-4 py-8 sm:py-12">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="h-10 w-full max-w-2xl" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <Skeleton className="h-5 w-2/3 max-w-md" />
        </div>
      </div>
      <div className="container-page space-y-8 py-16">
        <Skeleton className="aspect-video w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
          <div className="space-y-4">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

function ProjectNotFound() {
  return (
    <section className="section-padding">
      <div className="container-page enter-stagger flex max-w-2xl flex-col items-start">
        <p className="text-sm font-medium text-primary">Erreur 404</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Projet introuvable</h1>
        <p className="mt-4 text-muted-foreground">
          Ce projet n&apos;existe pas ou n&apos;est plus publié.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/projets">Retour aux projets</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Accueil</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const projectSlug = slug ?? ''
  const { data: portfolio } = usePortfolio()
  const { data: project, isPending, isError, error, refetch } = useProject(projectSlug)

  const siteName = portfolio?.settings.site_name ?? FALLBACK_SITE_NAME
  const notFound = isError && toApiError(error).isNotFound
  const jsonLd = useMemo(
    () =>
      project
        ? buildProjectJsonLd(project, `${window.location.origin}/projets/${project.slug}`)
        : null,
    [project],
  )

  usePageMeta({
    title: project
      ? project.meta_title || `${project.title} — ${siteName}`
      : notFound
        ? `Projet introuvable — ${siteName}`
        : 'Projet',
    description: project
      ? project.meta_description || project.excerpt
      : (portfolio?.settings.seo_global_description ?? ''),
    image: project?.cover_image_url,
    type: 'article',
    noindex: notFound,
    jsonLd,
  })

  if (portfolio && !isSectionEnabled(portfolio.settings, 'projects')) {
    return <SectionDisabled title="Projets" />
  }

  if (isPending) {
    return <ProjectDetailSkeleton />
  }

  if (isError) {
    if (notFound) {
      return <ProjectNotFound />
    }

    return (
      <section className="section-padding">
        <div className="container-page">
          <QueryError
            error={error}
            onRetry={() => void refetch()}
            title="Le projet n'a pas pu être chargé"
          />
        </div>
      </section>
    )
  }

  if (!project) {
    return <ProjectNotFound />
  }

  const demoUrl = isSafeHttpUrl(project.demo_url) ? project.demo_url : null
  const repositoryUrl = isSafeHttpUrl(project.repository_url) ? project.repository_url : null
  const publishedLabel = formatLongDate(project.published_at)
  const gallery = project.gallery.filter(
    (image): image is ProjectImage & { url: string } => Boolean(image.url),
  )

  return (
    <>
      <article>
        <header className="relative isolate overflow-hidden border-b border-border bg-card">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="ambient-orb absolute -top-28 right-[-8%] size-72 rounded-full bg-primary/10 blur-3xl" />
            <div className="ambient-orb absolute -bottom-36 left-[8%] size-60 rounded-full bg-accent-foreground/[0.07] blur-3xl [animation-delay:-7s] [animation-duration:22s]" />
          </div>
          <div className="container-page enter-stagger relative py-8 sm:py-12">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/">Accueil</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/projets">Projets</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="line-clamp-1 max-w-56 sm:max-w-xs">
                    {project.title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="mt-6 flex flex-wrap items-center gap-2">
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

            <h1 className="mt-4 max-w-4xl text-3xl leading-tight sm:text-4xl lg:text-5xl">
              {project.title}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {project.excerpt}
            </p>

            {project.project_date || publishedLabel ? (
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {project.project_date ? (
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                    {project.project_date}
                  </span>
                ) : null}
                {publishedLabel ? <span>Publié le {publishedLabel}</span> : null}
              </div>
            ) : null}

            {demoUrl || repositoryUrl ? (
              <div className="mt-7 flex flex-wrap gap-3">
                {demoUrl ? (
                  <Button asChild size="lg">
                    <a href={demoUrl} target="_blank" rel="noopener noreferrer">
                      Voir la démo
                      <ExternalLink aria-hidden="true" />
                    </a>
                  </Button>
                ) : null}
                {repositoryUrl ? (
                  <Button asChild size="lg" variant="outline">
                    <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
                      <GitHubIcon className="size-4" />
                      Code source
                    </a>
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        </header>

        <div className="section-padding">
          <div className="container-page space-y-12">
            {project.cover_image_url ? (
              <Reveal
                as="figure"
                className="overflow-hidden rounded-2xl border border-border bg-muted shadow-soft"
              >
                <img
                  src={project.cover_image_url}
                  alt={`Couverture du projet ${project.title}`}
                  decoding="async"
                  className="aspect-video w-full object-cover"
                />
              </Reveal>
            ) : null}

            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
              <div className="min-w-0 space-y-12">
                <Reveal as="section" aria-labelledby="project-description-heading" className="space-y-4">
                  <h2 id="project-description-heading" className="text-2xl">
                    À propos du projet
                  </h2>
                  <RichText content={project.description} />
                </Reveal>

                {gallery.length > 0 ? (
                  <section aria-labelledby="project-gallery-heading" className="space-y-4">
                    <h2 id="project-gallery-heading" className="text-2xl">
                      Galerie
                    </h2>
                    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {gallery.map((image, index) => {
                        const caption = image.alt_text?.trim()

                        return (
                          <Reveal
                            as="li"
                            key={image.id}
                            delay={Math.min(index * 70, 280)}
                          >
                            <figure className="group overflow-hidden rounded-xl border border-border bg-muted">
                              <div className="overflow-hidden">
                                <img
                                  src={image.url}
                                  alt={caption || `Aperçu ${index + 1} du projet ${project.title}`}
                                  loading="lazy"
                                  decoding="async"
                                  className="aspect-video w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                                />
                              </div>
                              {caption ? (
                                <figcaption className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
                                  {caption}
                                </figcaption>
                              ) : null}
                            </figure>
                          </Reveal>
                        )
                      })}
                    </ul>
                  </section>
                ) : null}
              </div>

              <aside className="lg:sticky lg:top-24">
                <Reveal delay={80}>
                  <Card className="gap-5 p-6 shadow-soft">
                  <h2 className="text-base font-semibold">Informations</h2>

                  <dl className="space-y-4 text-sm">
                    {project.category ? (
                      <div>
                        <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          Catégorie
                        </dt>
                        <dd className="mt-1 text-foreground">{project.category}</dd>
                      </div>
                    ) : null}
                    {project.project_date ? (
                      <div>
                        <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          Date du projet
                        </dt>
                        <dd className="mt-1 text-foreground">{project.project_date}</dd>
                      </div>
                    ) : null}
                    {publishedLabel ? (
                      <div>
                        <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          Publication
                        </dt>
                        <dd className="mt-1 text-foreground">{publishedLabel}</dd>
                      </div>
                    ) : null}
                    {project.technologies.length > 0 ? (
                      <div>
                        <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          Technologies
                        </dt>
                        <dd className="mt-2">
                          <ul className="flex flex-wrap gap-1.5">
                            {project.technologies.map((technology) => (
                              <li key={technology.id}>
                                <Badge variant="outline" className="font-normal">
                                  {technology.name}
                                </Badge>
                              </li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    ) : null}
                  </dl>

                  {demoUrl || repositoryUrl ? (
                    <>
                      <Separator />
                      <div className="flex flex-col gap-2">
                        {demoUrl ? (
                          <Button asChild variant="outline" className="w-full">
                            <a href={demoUrl} target="_blank" rel="noopener noreferrer">
                              <ExternalLink aria-hidden="true" />
                              Voir la démo
                            </a>
                          </Button>
                        ) : null}
                        {repositoryUrl ? (
                          <Button asChild variant="outline" className="w-full">
                            <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">
                              <GitHubIcon className="size-4" />
                              Code source
                            </a>
                          </Button>
                        ) : null}
                      </div>
                    </>
                  ) : null}

                  <Separator />
                  <Button asChild variant="ghost" className="w-full justify-start">
                    <Link to="/projets">
                      <ArrowLeft aria-hidden="true" />
                      Retour aux projets
                    </Link>
                  </Button>
                  </Card>
                </Reveal>
              </aside>
            </div>
          </div>
        </div>
      </article>

      <CtaBanner />
    </>
  )
}
