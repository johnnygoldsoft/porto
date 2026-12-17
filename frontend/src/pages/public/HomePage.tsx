import { ArrowRight, CircleCheck, Clock, Download, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { QueryError } from '@/components/feedback/QueryError'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortfolio } from '@/features/portfolio/hooks'
import { usePageTitle } from '@/hooks/use-page-title'
import { getInitials } from '@/lib/format'

function HomeHeroSkeleton() {
  return (
    <section aria-busy="true" aria-label="Chargement du profil" className="border-b border-border">
      <div className="container-page grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:py-24">
        <div className="space-y-5">
          <Skeleton className="h-6 w-64 max-w-full" />
          <Skeleton className="h-12 w-full max-w-lg" />
          <Skeleton className="h-12 w-4/5 max-w-md" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <Skeleton className="h-5 w-2/3 max-w-md" />
          <div className="flex gap-3 pt-2">
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <Skeleton className="mx-auto aspect-[4/5] w-full max-w-sm rounded-2xl" />
      </div>
    </section>
  )
}

export function HomePage() {
  const { data, isPending, isError, error, refetch } = usePortfolio()

  usePageTitle(data?.profile?.seo_title ?? data?.settings.seo_global_title ?? data?.settings.site_name)

  if (isPending) {
    return <HomeHeroSkeleton />
  }

  if (isError) {
    return (
      <div className="container-page py-16">
        <QueryError
          error={error}
          onRetry={() => void refetch()}
          title="Le portfolio n'a pas pu être chargé"
        />
      </div>
    )
  }

  const profile = data.profile

  if (!profile) {
    return (
      <div className="container-page py-16">
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <h1 className="text-2xl font-semibold">Le profil n&apos;est pas encore configuré</h1>
          <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
            Les informations du portfolio seront affichées dès qu&apos;elles auront été renseignées dans
            l&apos;administration.
          </p>
        </div>
      </div>
    )
  }

  return (
    <section className="border-b border-border">
      <div className="container-page grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:py-24">
        <div className="min-w-0">
          <Badge
            variant="secondary"
            className="max-w-full whitespace-normal rounded-full px-3 py-1 text-left text-xs font-medium leading-snug"
          >
            <CircleCheck className="shrink-0 text-success" aria-hidden="true" />
            {profile.availability}
          </Badge>

          <p className="mt-6 text-sm font-medium text-primary">{profile.professional_name}</p>
          <h1 className="mt-2 text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">{profile.full_name}</h1>
          <p className="mt-4 max-w-2xl text-lg font-medium leading-relaxed text-foreground/90 sm:text-xl">
            {profile.headline}
          </p>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {profile.short_bio}
          </p>

          <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <dt className="sr-only">Localisation</dt>
              <dd>{profile.location}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="size-4 shrink-0" aria-hidden="true" />
              <dt className="sr-only">Fuseau horaire</dt>
              <dd>{profile.timezone}</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to="/projets">
                Voir mes projets
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/contact">Me contacter</Link>
            </Button>
            {profile.cv_url ? (
              <Button asChild size="lg" variant="ghost">
                <a href={profile.cv_url} target="_blank" rel="noopener noreferrer">
                  <Download aria-hidden="true" />
                  Télécharger le CV
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        <div className="min-w-0">
          <Card className="mx-auto w-full max-w-sm gap-0 overflow-hidden border-border p-0 shadow-soft">
            <div className="aspect-[4/5] w-full bg-muted">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={`Portrait de ${profile.full_name}`}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center p-8">
                  <span className="flex size-32 items-center justify-center rounded-2xl bg-primary/10 text-4xl font-semibold text-primary">
                    {getInitials(profile.full_name)}
                  </span>
                </div>
              )}
            </div>
            <div className="space-y-1 border-t border-border px-6 py-5">
              <p className="font-semibold text-foreground">{profile.brand_name}</p>
              <p className="text-sm text-muted-foreground">{profile.location}</p>
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}
