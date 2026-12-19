import { Layers } from 'lucide-react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { CtaBanner } from '@/components/public/CtaBanner'
import { AppIcon } from '@/components/shared/AppIcon'
import { PageHeader } from '@/components/shared/PageHeader'
import { Reveal } from '@/components/shared/Reveal'
import { SectionDisabled } from '@/components/shared/SectionDisabled'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortfolio } from '@/features/portfolio/hooks'
import { usePageMeta } from '@/hooks/use-page-meta'
import { slugify } from '@/lib/format'
import { isSectionEnabled } from '@/lib/sections'
import { getCategoryIcon, groupSkillsByCategory } from '@/lib/skills'

const PAGE_DESCRIPTION = 'Les technologies et savoir-faire que je mobilise au quotidien, classés par domaine.'

function SkillsSkeleton() {
  return (
    <>
      <PageHeader title="Compétences" description={PAGE_DESCRIPTION} />
      <div
        className="container-page grid gap-6 py-16 md:grid-cols-2 lg:py-24"
        aria-busy="true"
        aria-label="Chargement des compétences"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-44 rounded-xl" />
        ))}
      </div>
    </>
  )
}

export function SkillsPage() {
  const { data, isPending, isError, error, refetch } = usePortfolio()

  usePageMeta({
    title: data ? `Compétences — ${data.settings.site_name}` : 'Compétences',
    description: data?.profile?.seo_description ?? data?.settings.seo_global_description,
  })

  if (data && !isSectionEnabled(data.settings, 'skills')) {
    return <SectionDisabled title="Compétences" />
  }

  if (isPending) {
    return <SkillsSkeleton />
  }

  if (isError) {
    return (
      <>
        <PageHeader title="Compétences" description={PAGE_DESCRIPTION} />
        <div className="container-page py-16">
          <QueryError
            error={error}
            onRetry={() => void refetch()}
            title="Les compétences n'ont pas pu être chargées"
          />
        </div>
      </>
    )
  }

  const skills = data.skills
  const groups = groupSkillsByCategory(skills)

  return (
    <>
      <PageHeader title="Compétences" description={PAGE_DESCRIPTION} />

      <section className="section-padding" aria-label="Liste des compétences">
        <div className="container-page space-y-10">
          {groups.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="Aucune compétence n'est renseignée pour le moment"
              description="Les compétences ajoutées depuis l'administration apparaîtront ici, classées par catégorie."
            />
          ) : (
            <>
              {groups.length > 1 ? (
                <nav aria-label="Catégories de compétences" className="flex flex-wrap gap-2">
                  {groups.map((group) => (
                    <a
                      key={group.category}
                      href={`#${slugify(group.category)}`}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-[color,border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-accent/40 hover:text-foreground motion-reduce:hover:translate-y-0"
                    >
                      {group.category}
                      <span className="text-xs text-muted-foreground">{group.skills.length}</span>
                    </a>
                  ))}
                </nav>
              ) : null}

              <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
                {groups.map((group, index) => {
                  const CategoryIcon = getCategoryIcon(group.category)
                  const headingId = `${slugify(group.category)}-title`

                  return (
                    <Reveal
                      as="section"
                      key={group.category}
                      id={slugify(group.category)}
                      aria-labelledby={headingId}
                      delay={Math.min(index * 70, 280)}
                      className="scroll-mt-24"
                    >
                      <Card className="gap-5 p-6 shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-primary/15 hover:shadow-lifted">
                        <div className="flex items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                            <CategoryIcon className="size-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <h2 id={headingId} className="text-lg leading-tight">
                              {group.category}
                            </h2>
                            <p className="text-xs text-muted-foreground">
                              {group.skills.length}{' '}
                              {group.skills.length > 1 ? 'compétences' : 'compétence'}
                            </p>
                          </div>
                        </div>

                        <ul className="flex flex-wrap gap-2">
                          {group.skills.map((skill) => (
                            <li
                              key={skill.id}
                              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-sm transition-colors duration-200 hover:border-primary/25 hover:bg-accent/40"
                            >
                              {skill.icon ? (
                                <AppIcon name={skill.icon} className="size-4 shrink-0 text-primary" />
                              ) : null}
                              <span className="font-medium text-foreground">{skill.name}</span>
                              {skill.proficiency ? (
                                <span className="text-xs text-muted-foreground">
                                  · {skill.proficiency}
                                </span>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </Card>
                    </Reveal>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </section>

      <CtaBanner />
    </>
  )
}
