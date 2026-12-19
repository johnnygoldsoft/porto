import { Award, FileText, GraduationCap } from 'lucide-react'
import type { ComponentType } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { CtaBanner } from '@/components/public/CtaBanner'
import { PageHeader } from '@/components/shared/PageHeader'
import { Reveal } from '@/components/shared/Reveal'
import { SectionDisabled } from '@/components/shared/SectionDisabled'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortfolio } from '@/features/portfolio/hooks'
import { usePageMeta } from '@/hooks/use-page-meta'
import { formatPeriod } from '@/lib/format'
import { isSectionEnabled } from '@/lib/sections'
import type { Education } from '@/types/entities'

const PAGE_DESCRIPTION = 'Diplômes, formations et certifications professionnelles.'

interface EducationGroupProps {
  id: string
  title: string
  description: string
  icon: ComponentType<{ className?: string }>
  items: Education[]
  emptyLabel: string
}

function EducationGroup({ id, title, description, icon: Icon, items, emptyLabel }: EducationGroupProps) {
  const headingId = `${id}-heading`

  return (
    <section aria-labelledby={headingId} className="space-y-6">
      <SectionHeading
        titleId={headingId}
        title={title}
        description={description}
        action={
          <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        }
      />

      {items.length === 0 ? (
        <p className="animate-enter-fade rounded-xl border border-dashed border-border bg-card px-5 py-6 text-sm text-muted-foreground">
          {emptyLabel}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item, index) => {
            const period = formatPeriod(item.start_date, item.end_date)

            return (
              <Reveal
                as="li"
                key={item.id}
                delay={Math.min(index * 70, 280)}
                className="h-full"
              >
                <Card className="h-full gap-3 p-5 shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-primary/15 hover:shadow-lifted sm:p-6">
                  <div className="space-y-1.5">
                    <h3 className="text-base leading-snug">{item.title}</h3>
                    {item.institution ? (
                      <p className="text-sm font-medium text-foreground/85">{item.institution}</p>
                    ) : null}
                    {period ? (
                      <p className="text-sm text-muted-foreground">{period}</p>
                    ) : null}
                  </div>

                  {item.description ? (
                    <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                      {item.description}
                    </p>
                  ) : null}

                  {item.document_url ? (
                    <div className="pt-1">
                      <Button asChild variant="outline" size="sm">
                        <a href={item.document_url} target="_blank" rel="noopener noreferrer">
                          <FileText aria-hidden="true" />
                          Consulter le document
                        </a>
                      </Button>
                    </div>
                  ) : null}
                </Card>
              </Reveal>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function EducationsSkeleton() {
  return (
    <>
      <PageHeader title="Formations et certifications" description={PAGE_DESCRIPTION} />
      <div
        className="container-page grid gap-6 py-16 md:grid-cols-2 lg:py-24"
        aria-busy="true"
        aria-label="Chargement des formations et certifications"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-32 rounded-xl" />
        ))}
      </div>
    </>
  )
}

export function EducationsPage() {
  const { data, isPending, isError, error, refetch } = usePortfolio()

  usePageMeta({
    title: data ? `Formations et certifications — ${data.settings.site_name}` : 'Formations et certifications',
    description: data?.profile?.seo_description ?? data?.settings.seo_global_description,
  })

  if (data && !isSectionEnabled(data.settings, 'educations')) {
    return <SectionDisabled title="Formations et certifications" />
  }

  if (isPending) {
    return <EducationsSkeleton />
  }

  if (isError) {
    return (
      <>
        <PageHeader title="Formations et certifications" description={PAGE_DESCRIPTION} />
        <div className="container-page py-16">
          <QueryError
            error={error}
            onRetry={() => void refetch()}
            title="Les formations et certifications n'ont pas pu être chargées"
          />
        </div>
      </>
    )
  }

  const educations = data.educations
  const formations = educations.filter((item) => item.type === 'education')
  const certifications = educations.filter((item) => item.type === 'certification')

  return (
    <>
      <PageHeader title="Formations et certifications" description={PAGE_DESCRIPTION} />

      <div className="section-padding">
        <div className="container-page">
          {educations.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="Aucune formation n'est renseignée pour le moment"
              description="Les formations et certifications ajoutées depuis l'administration apparaîtront ici."
            />
          ) : (
            <div className="space-y-16">
              <EducationGroup
                id="formations"
                title="Formations"
                description="Diplômes et cursus académiques."
                icon={GraduationCap}
                items={formations}
                emptyLabel="Aucune formation enregistrée pour le moment."
              />
              <EducationGroup
                id="certifications"
                title="Certifications"
                description="Certifications professionnelles et attestations."
                icon={Award}
                items={certifications}
                emptyLabel="Aucune certification enregistrée pour le moment."
              />
            </div>
          )}
        </div>
      </div>

      <CtaBanner />
    </>
  )
}
