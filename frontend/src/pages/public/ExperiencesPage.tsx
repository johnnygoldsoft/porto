import { Briefcase } from 'lucide-react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { CtaBanner } from '@/components/public/CtaBanner'
import { ExperienceTimeline } from '@/components/public/ExperienceTimeline'
import { PageHeader } from '@/components/shared/PageHeader'
import { SectionDisabled } from '@/components/shared/SectionDisabled'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortfolio } from '@/features/portfolio/hooks'
import { usePageMeta } from '@/hooks/use-page-meta'
import { isSectionEnabled } from '@/lib/sections'

const PAGE_DESCRIPTION = 'Les missions et postes qui ont construit mon expertise, du support technique au développement.'

function ExperiencesSkeleton() {
  return (
    <>
      <PageHeader title="Expériences" description={PAGE_DESCRIPTION} />
      <div
        className="list-enter container-page max-w-3xl space-y-6 py-16 lg:py-24"
        aria-busy="true"
        aria-label="Chargement des expériences"
      >
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-36 rounded-xl" />
        ))}
      </div>
    </>
  )
}

export function ExperiencesPage() {
  const { data, isPending, isError, error, refetch } = usePortfolio()

  usePageMeta({
    title: data ? `Expériences — ${data.settings.site_name}` : 'Expériences',
    description: data?.profile?.seo_description ?? data?.settings.seo_global_description,
  })

  if (data && !isSectionEnabled(data.settings, 'experiences')) {
    return <SectionDisabled title="Expériences" />
  }

  if (isPending) {
    return <ExperiencesSkeleton />
  }

  if (isError) {
    return (
      <>
        <PageHeader title="Expériences" description={PAGE_DESCRIPTION} />
        <div className="container-page py-16">
          <QueryError
            error={error}
            onRetry={() => void refetch()}
            title="Les expériences n'ont pas pu être chargées"
          />
        </div>
      </>
    )
  }

  const experiences = data.experiences

  return (
    <>
      <PageHeader title="Expériences" description={PAGE_DESCRIPTION} />

      <section
        className="section-padding"
        aria-labelledby="experiences-list-heading"
      >
        <div className="container-page">
          <h2 id="experiences-list-heading" className="sr-only">
            Parcours professionnel
          </h2>
          {experiences.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="Aucune expérience n'est renseignée pour le moment"
              description="Les expériences ajoutées depuis l'administration apparaîtront ici, sous forme de timeline."
            />
          ) : (
            <ExperienceTimeline items={experiences} className="max-w-3xl" />
          )}
        </div>
      </section>

      <CtaBanner />
    </>
  )
}
