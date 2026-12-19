import { Boxes, Clock, CreditCard, ShieldCheck, Sparkles } from 'lucide-react'
import type { ComponentType } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { CtaBanner } from '@/components/public/CtaBanner'
import { ServiceCard } from '@/components/public/ServiceCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { Reveal } from '@/components/shared/Reveal'
import { SectionDisabled } from '@/components/shared/SectionDisabled'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortfolio } from '@/features/portfolio/hooks'
import { usePageMeta } from '@/hooks/use-page-meta'
import { isSectionEnabled } from '@/lib/sections'
import type { CollaborationTerms } from '@/types/entities'

const PAGE_DESCRIPTION =
  'Domaines d’intervention et modalités indicatives pour travailler ensemble.'

type IconComponent = ComponentType<{ className?: string }>

interface TermDefinition {
  key: keyof CollaborationTerms
  label: string
  icon: IconComponent
}

const TERM_DEFINITIONS: TermDefinition[] = [
  { key: 'delays', label: 'Délais indicatifs', icon: Clock },
  { key: 'delivery', label: 'Livraison', icon: Boxes },
  { key: 'warranty', label: 'Garantie', icon: ShieldCheck },
  { key: 'payment', label: 'Modalités de paiement', icon: CreditCard },
]

function ServicesSkeleton() {
  return (
    <>
      <PageHeader title="Services & collaboration" description={PAGE_DESCRIPTION} />
      <div
        className="container-page grid gap-6 py-16 sm:grid-cols-2 lg:grid-cols-3 lg:py-24"
        aria-busy="true"
        aria-label="Chargement des services"
      >
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-48 rounded-xl" />
        ))}
      </div>
    </>
  )
}

export function ServicesPage() {
  const { data, isPending, isError, error, refetch } = usePortfolio()

  usePageMeta({
    title: data ? `Services & collaboration — ${data.settings.site_name}` : 'Services & collaboration',
    description: data?.profile?.seo_description ?? data?.settings.seo_global_description,
  })

  if (data && !isSectionEnabled(data.settings, 'services')) {
    return <SectionDisabled title="Services & collaboration" />
  }

  if (isPending) {
    return <ServicesSkeleton />
  }

  if (isError) {
    return (
      <>
        <PageHeader title="Services & collaboration" description={PAGE_DESCRIPTION} />
        <div className="container-page py-16">
          <QueryError
            error={error}
            onRetry={() => void refetch()}
            title="Les services n'ont pas pu être chargés"
          />
        </div>
      </>
    )
  }

  const { services, settings } = data
  const terms = TERM_DEFINITIONS.filter((definition) => {
    const value = settings.collaboration_terms[definition.key]

    return typeof value === 'string' && value.trim().length > 0
  })

  return (
    <>
      <PageHeader title="Services & collaboration" description={PAGE_DESCRIPTION} />

      <div className="section-padding">
        <div className="container-page space-y-16">
          {services.length === 0 && terms.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="Les services seront bientôt présentés"
              description="Les prestations et modalités de collaboration ajoutées depuis l'administration apparaîtront ici."
            />
          ) : (
            <>
              {services.length > 0 ? (
                <section aria-labelledby="services-list-heading" className="space-y-8">
                  <SectionHeading
                    eyebrow="Prestations"
                    titleId="services-list-heading"
                    title="Domaines d’intervention"
                    description="Des prestations concrètes, du développement d’applications à l’administration système."
                  />
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map((service, index) => (
                      <Reveal
                        key={service.id}
                        delay={Math.min(index * 80, 240)}
                        className="h-full"
                      >
                        <ServiceCard service={service} />
                      </Reveal>
                    ))}
                  </div>
                </section>
              ) : null}

              {terms.length > 0 ? (
                <section aria-labelledby="services-terms-heading" className="space-y-8">
                  <SectionHeading
                    eyebrow="Collaboration"
                    titleId="services-terms-heading"
                    title="Modalités indicatives"
                    description="Ces informations sont fournies à titre indicatif et peuvent être ajustées selon la nature et l’ampleur du projet."
                  />

                  <Reveal as="dl" delay={80} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {terms.map((definition) => {
                      const value = settings.collaboration_terms[definition.key]

                      return (
                        <Card
                          key={definition.key}
                          className="h-full gap-3 p-5 shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/15 hover:shadow-lifted motion-reduce:hover:translate-y-0 sm:p-6"
                        >
                          <dt className="flex items-center gap-3 text-base font-semibold text-foreground">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                              <definition.icon className="size-4" aria-hidden="true" />
                            </span>
                            {definition.label}
                          </dt>
                          <dd className="text-sm leading-relaxed text-muted-foreground">
                            {value}
                          </dd>
                        </Card>
                      )
                    })}
                  </Reveal>

                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Les délais et modalités présentés sont donnés à titre indicatif et ne
                    constituent pas un engagement contractuel : chaque collaboration est cadrée
                    selon le besoin réel.
                  </p>
                </section>
              ) : null}
            </>
          )}
        </div>
      </div>

      <CtaBanner />
    </>
  )
}
