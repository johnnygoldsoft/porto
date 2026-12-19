import {
  ArrowRight,
  CircleCheck,
  Clock,
  Download,
  FolderKanban,
  MapPin,
  UserRound,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { CtaBanner } from '@/components/public/CtaBanner'
import { ExperienceTimeline } from '@/components/public/ExperienceTimeline'
import { ProjectCard } from '@/components/public/ProjectCard'
import { ServiceCard } from '@/components/public/ServiceCard'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { Reveal } from '@/components/shared/Reveal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortfolio } from '@/features/portfolio/hooks'
import { usePageMeta } from '@/hooks/use-page-meta'
import { getInitials } from '@/lib/format'
import { isSectionEnabled } from '@/lib/sections'
import { getCategoryIcon, groupSkillsByCategory } from '@/lib/skills'
import { buildPortfolioJsonLd } from '@/lib/structured-data'

function HomeHeroSkeleton() {
  return (
    <section className="border-b border-border" aria-hidden="true">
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

function HomePageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Chargement du portfolio">
      <HomeHeroSkeleton />
      <div className="container-page space-y-8 py-16">
        <div className="space-y-3">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-full max-w-xl" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-40 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  )
}

export function HomePage() {
  const { data, isPending, isError, error, refetch } = usePortfolio()
  const jsonLd = useMemo(
    () => (data ? buildPortfolioJsonLd(data, `${window.location.origin}/`) : null),
    [data],
  )

  usePageMeta({
    title: data?.profile?.seo_title ?? data?.settings.seo_global_title ?? data?.settings.site_name,
    description: data?.profile?.seo_description ?? data?.settings.seo_global_description,
    image: data?.profile?.avatar_url ?? data?.settings.logo_url,
    jsonLd,
  })

  if (isPending) {
    return <HomePageSkeleton />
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
        <EmptyState
          icon={UserRound}
          title="Le profil n'est pas encore configuré"
          description="Les informations du portfolio seront affichées dès qu'elles auront été renseignées dans l'administration."
        />
      </div>
    )
  }

  const { skills, experiences, services, projects, settings } = data

  const showAbout = isSectionEnabled(settings, 'about')
  const showSkills = isSectionEnabled(settings, 'skills') && skills.length > 0
  const showProjects = isSectionEnabled(settings, 'projects')
  const showExperiences = isSectionEnabled(settings, 'experiences') && experiences.length > 0
  const showServices = isSectionEnabled(settings, 'services') && services.length > 0
  const showContact = isSectionEnabled(settings, 'contact')

  const skillGroups = groupSkillsByCategory(skills)
  const featuredProjects = projects.filter((project) => project.is_featured)
  const highlightedProjects = (featuredProjects.length > 0 ? featuredProjects : projects).slice(0, 3)
  const recentExperiences = experiences.slice(0, 3)

  return (
    <>
      {/* Hero : identité, accroche, localisation, disponibilité et appels à l'action */}
      <section className="relative isolate overflow-hidden border-b border-border">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="ambient-orb absolute -top-32 right-[-12%] size-[30rem] rounded-full bg-primary/10 blur-3xl" />
          <div className="ambient-orb absolute -bottom-40 left-[-12%] size-[24rem] rounded-full bg-accent-foreground/10 blur-3xl [animation-delay:-8s] [animation-duration:23s]" />
        </div>

        <div className="container-page grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:py-24">
          <div className="enter-stagger min-w-0">
            <Badge
              variant="secondary"
              className="max-w-full rounded-full px-3 py-1 text-left text-xs leading-snug font-medium whitespace-normal"
            >
              <CircleCheck className="shrink-0 text-success" aria-hidden="true" />
              {profile.availability}
            </Badge>

            <p className="mt-6 text-sm font-medium text-primary">{profile.professional_name}</p>
            <h1 className="mt-2 text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">{profile.full_name}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed font-medium text-foreground/90 sm:text-xl">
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
              {showProjects ? (
                <Button asChild size="lg">
                  <Link to="/projets">
                    Voir mes projets
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              ) : null}
              {showContact ? (
                <Button asChild size="lg" variant="outline">
                  <Link to="/contact">Me contacter</Link>
                </Button>
              ) : null}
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

          <div className="animate-scale-in min-w-0" style={{ animationDelay: '160ms' }}>
            <Card className="mx-auto w-full max-w-sm gap-0 overflow-hidden border-border p-0 shadow-soft">
              <div className="aspect-[4/5] w-full bg-muted">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={`Portrait de ${profile.full_name}`}
                    decoding="async"
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center p-8">
                    <span
                      className="flex size-32 items-center justify-center rounded-2xl bg-primary/10 text-4xl font-semibold text-primary"
                      aria-hidden="true"
                    >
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

      {/* Présentation courte */}
      {showAbout ? (
        <section className="section-padding" aria-labelledby="home-about-heading">
          <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
            <SectionHeading
              eyebrow="À propos"
              titleId="home-about-heading"
              title="Un développeur polyvalent, du réseau à l'interface"
              description={profile.short_bio}
            />

            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Reveal
                  delay={80}
                  className="rounded-xl border border-border bg-card p-5 shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-primary/15 hover:shadow-lifted"
                >
                  <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <MapPin className="size-4 text-primary" aria-hidden="true" />
                    Localisation
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{profile.location}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Fuseau horaire : {profile.timezone}</p>
                </Reveal>
                <Reveal
                  delay={140}
                  className="rounded-xl border border-border bg-card p-5 shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-primary/15 hover:shadow-lifted"
                >
                  <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <CircleCheck className="size-4 text-success" aria-hidden="true" />
                    Disponibilité
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">{profile.availability}</p>
                </Reveal>
              </div>

              <Reveal delay={200} className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/a-propos">
                    En savoir plus
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                {profile.cv_url ? (
                  <Button asChild variant="outline">
                    <a href={profile.cv_url} target="_blank" rel="noopener noreferrer">
                      <Download aria-hidden="true" />
                      Télécharger le CV
                    </a>
                  </Button>
                ) : null}
              </Reveal>
            </div>
          </div>
        </section>
      ) : null}

      {/* Aperçu des compétences principales */}
      {showSkills ? (
        <section className="section-padding border-t border-border" aria-labelledby="home-skills-heading">
          <div className="container-page space-y-10">
            <SectionHeading
              eyebrow="Compétences"
              titleId="home-skills-heading"
              title="Des technologies maîtrisées, du front au réseau"
              description="Un aperçu des outils et savoir-faire que je mobilise au quotidien."
              action={
                <Button asChild variant="outline">
                  <Link to="/competences">
                    Toutes les compétences
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              }
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {skillGroups.map((group, index) => {
                const Icon = getCategoryIcon(group.category)
                const preview = group.skills.slice(0, 4)
                const remaining = group.skills.length - preview.length

                return (
                  <Reveal
                    key={group.category}
                    delay={Math.min(index * 70, 280)}
                    className="h-full"
                  >
                    <Card className="group h-full gap-4 p-5 shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/15 hover:shadow-lifted motion-reduce:hover:translate-y-0">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <h3 className="text-base leading-tight font-semibold">{group.category}</h3>
                      </div>
                      <ul className="flex flex-wrap gap-2">
                        {preview.map((skill) => (
                          <li key={skill.id}>
                            <Badge variant="secondary" className="font-normal">
                              {skill.name}
                            </Badge>
                          </li>
                        ))}
                        {remaining > 0 ? (
                          <li>
                            <Badge variant="outline" className="font-normal text-muted-foreground">
                              +{remaining}
                            </Badge>
                          </li>
                        ) : null}
                      </ul>
                    </Card>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* Sélection des projets publiés */}
      {showProjects ? (
        <section className="section-padding border-t border-border" aria-labelledby="home-projects-heading">
          <div className="container-page space-y-10">
            <SectionHeading
              eyebrow="Projets"
              titleId="home-projects-heading"
              title={featuredProjects.length > 0 ? 'Projets mis en avant' : 'Réalisations sélectionnées'}
              description="Un aperçu de projets publiés, avec leurs technologies et leur fiche détaillée."
              action={
                projects.length > 0 ? (
                  <Button asChild variant="outline">
                    <Link to="/projets">
                      Tous les projets
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                ) : undefined
              }
            />

            {highlightedProjects.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {highlightedProjects.map((project, index) => (
                  <Reveal
                    key={project.id}
                    delay={Math.min(index * 80, 240)}
                    className="h-full"
                  >
                    <ProjectCard project={project} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FolderKanban}
                title="Les projets seront bientôt en ligne"
                description="Aucun projet n'est publié pour le moment. Les réalisations ajoutées depuis l'administration apparaîtront ici."
                action={
                  showContact ? (
                    <Button asChild variant="outline">
                      <Link to="/contact">Discutons de votre projet</Link>
                    </Button>
                  ) : undefined
                }
              />
            )}
          </div>
        </section>
      ) : null}

      {/* Aperçu des expériences */}
      {showExperiences ? (
        <section className="section-padding border-t border-border" aria-labelledby="home-experiences-heading">
          <div className="container-page space-y-10">
            <SectionHeading
              eyebrow="Parcours"
              titleId="home-experiences-heading"
              title="Expériences récentes"
              description="Les missions et responsabilités qui ont construit mon expertise."
              action={
                <Button asChild variant="outline">
                  <Link to="/experiences">
                    Tout le parcours
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              }
            />

            <ExperienceTimeline items={recentExperiences} className="max-w-3xl" />
          </div>
        </section>
      ) : null}

      {/* Services et collaboration */}
      {showServices ? (
        <section className="section-padding border-t border-border" aria-labelledby="home-services-heading">
          <div className="container-page space-y-10">
            <SectionHeading
              eyebrow="Services & collaboration"
              titleId="home-services-heading"
              title="Comment je peux vous accompagner"
              description="Des prestations concrètes, du développement d'applications à l'administration système."
              action={
                <Button asChild variant="outline">
                  <Link to="/services">
                    Services et modalités
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              }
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
          </div>
        </section>
      ) : null}

      {/* Bandeau de contact final */}
      <CtaBanner />
    </>
  )
}
