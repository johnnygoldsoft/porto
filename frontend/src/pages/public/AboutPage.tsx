import {
  ArrowRight,
  BadgeCheck,
  CircleCheck,
  Compass,
  Download,
  Globe,
  HeartHandshake,
  Mail,
  MapPin,
  PenTool,
  ShieldCheck,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { CtaBanner } from '@/components/public/CtaBanner'
import { GitHubIcon, LinkedInIcon } from '@/components/shared/SocialIcons'
import { RichText } from '@/components/shared/RichText'
import { SectionDisabled } from '@/components/shared/SectionDisabled'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { Reveal } from '@/components/shared/Reveal'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortfolio } from '@/features/portfolio/hooks'
import { usePageMeta } from '@/hooks/use-page-meta'
import { getInitials, isSafeHttpUrl } from '@/lib/format'
import { isSectionEnabled } from '@/lib/sections'

interface ValueItem {
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
  title: string
  description: string
}

const VALUES: ValueItem[] = [
  {
    icon: BadgeCheck,
    title: 'Qualité',
    description: 'Un code lisible, testé et maintenu, pensé pour durer et évoluer avec le projet.',
  },
  {
    icon: Compass,
    title: 'Rigueur',
    description: 'Des choix techniques assumés, documentés et adaptés aux besoins réels.',
  },
  {
    icon: ShieldCheck,
    title: 'Sécurité',
    description: 'Une attention constante portée à la protection des données et aux bonnes pratiques.',
  },
  {
    icon: PenTool,
    title: 'Ergonomie',
    description: 'Des interfaces claires et accessibles, agréables sur mobile comme sur ordinateur.',
  },
  {
    icon: HeartHandshake,
    title: 'Accompagnement',
    description: 'Une communication transparente à chaque étape, de la conception à la livraison.',
  },
]

const PAGE_DESCRIPTION = 'Mon parcours, ma démarche et les valeurs qui guident chaque projet.'

function AboutSkeleton() {
  return (
    <>
      <PageHeader title="À propos" description={PAGE_DESCRIPTION} />
      <div
        className="container-page grid items-start gap-10 py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:py-24"
        aria-busy="true"
        aria-label="Chargement de la page À propos"
      >
        <div className="space-y-4">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </>
  )
}

export function AboutPage() {
  const { data, isPending, isError, error, refetch } = usePortfolio()
  const profile = data?.profile

  usePageMeta({
    title: profile && data ? `À propos — ${profile.full_name} | ${data.settings.site_name}` : 'À propos',
    description: profile?.seo_description ?? data?.settings.seo_global_description,
  })

  if (data && !isSectionEnabled(data.settings, 'about')) {
    return <SectionDisabled title="À propos" />
  }

  if (isPending) {
    return <AboutSkeleton />
  }

  if (isError) {
    return (
      <>
        <PageHeader title="À propos" description={PAGE_DESCRIPTION} />
        <div className="container-page py-16">
          <QueryError
            error={error}
            onRetry={() => void refetch()}
            title="La page À propos n'a pas pu être chargée"
          />
        </div>
      </>
    )
  }

  if (!profile) {
    return (
      <>
        <PageHeader title="À propos" description={PAGE_DESCRIPTION} />
        <div className="container-page py-16">
          <EmptyState
            icon={Globe}
            title="Le profil n'est pas encore configuré"
            description="Les informations de présentation seront affichées dès qu'elles auront été renseignées dans l'administration."
          />
        </div>
      </>
    )
  }

  const contactEnabled = isSectionEnabled(data.settings, 'contact')
  const experiencesEnabled = isSectionEnabled(data.settings, 'experiences')
  const educationsEnabled = isSectionEnabled(data.settings, 'educations')

  const externalLinks: Array<{
    label: string
    href: string
    icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
  }> = []

  if (isSafeHttpUrl(profile.github_url)) {
    externalLinks.push({ label: 'GitHub', href: profile.github_url, icon: GitHubIcon })
  }
  if (isSafeHttpUrl(profile.linkedin_url)) {
    externalLinks.push({ label: 'LinkedIn', href: profile.linkedin_url, icon: LinkedInIcon })
  }
  if (isSafeHttpUrl(profile.website_url)) {
    externalLinks.push({ label: 'Site personnel', href: profile.website_url, icon: Globe })
  }

  return (
    <>
      <PageHeader title="À propos" description={PAGE_DESCRIPTION} />

      <section className="section-padding" aria-labelledby="about-bio-heading">
        <div className="container-page grid items-start gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-12">
          <div className="min-w-0 space-y-10">
            <Reveal>
              <Card className="gap-5 p-6 shadow-soft sm:p-8">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-primary">Présentation</p>
                  <h2 id="about-bio-heading" className="text-2xl">
                    Parcours et approche de travail
                  </h2>
                </div>
                {profile.biography ? (
                  <RichText content={profile.biography} />
                ) : (
                  <p className="text-base leading-relaxed text-muted-foreground">{profile.short_bio}</p>
                )}
              </Card>
            </Reveal>

            <section aria-labelledby="about-values-heading" className="space-y-6">
              <SectionHeading
                eyebrow="Valeurs"
                titleId="about-values-heading"
                title="Ce qui guide chaque projet"
              />
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {VALUES.map((value, index) => (
                  <Reveal
                    as="li"
                    key={value.title}
                    delay={Math.min(index * 60, 240)}
                    className="h-full"
                  >
                    <Card className="group h-full gap-3 p-5 shadow-soft transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/15 hover:shadow-lifted motion-reduce:hover:translate-y-0">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100">
                          <value.icon className="size-4" aria-hidden="true" />
                        </span>
                        <h3 className="text-base font-semibold">{value.title}</h3>
                      </div>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {value.description}
                      </p>
                    </Card>
                  </Reveal>
                ))}
              </ul>
            </section>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24">
            <Reveal delay={100}>
              <Card className="gap-5 p-6 shadow-soft">
                <div className="flex items-center gap-4">
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={`Portrait de ${profile.full_name}`}
                      loading="lazy"
                      decoding="async"
                      className="size-16 shrink-0 rounded-xl border border-border object-cover"
                    />
                  ) : (
                    <span
                      className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl font-semibold text-primary"
                      aria-hidden="true"
                    >
                      {getInitials(profile.full_name)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{profile.full_name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {profile.professional_name} · {profile.brand_name}
                    </p>
                  </div>
                </div>

              <p className="text-sm leading-relaxed text-muted-foreground">{profile.headline}</p>

              <Separator />

              <dl className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <dt className="sr-only">Localisation</dt>
                    <dd className="text-foreground">{profile.location}</dd>
                    <dd className="text-xs text-muted-foreground">Fuseau horaire : {profile.timezone}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  <div>
                    <dt className="sr-only">Disponibilité</dt>
                    <dd className="text-foreground">{profile.availability}</dd>
                  </div>
                </div>
              </dl>

              <div className="flex flex-col gap-2.5">
                {profile.cv_url ? (
                  <Button asChild className="w-full">
                    <a href={profile.cv_url} target="_blank" rel="noopener noreferrer">
                      <Download aria-hidden="true" />
                      Télécharger le CV
                    </a>
                  </Button>
                ) : null}
                {contactEnabled ? (
                  <Button
                    asChild
                    variant={profile.cv_url ? 'outline' : 'default'}
                    className="w-full"
                  >
                    <Link to="/contact">
                      <Mail aria-hidden="true" />
                      Me contacter
                    </Link>
                  </Button>
                ) : null}
              </div>

              {externalLinks.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                    Retrouvez-moi
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {externalLinks.map((link) => (
                      <Button key={link.label} asChild variant="outline" size="sm">
                        <a href={link.href} target="_blank" rel="noopener noreferrer">
                          <link.icon className="size-4" aria-hidden="true" />
                          {link.label}
                        </a>
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}
              </Card>
            </Reveal>

            {experiencesEnabled || educationsEnabled ? (
              <Reveal delay={180}>
                <Card className="gap-3 p-6 shadow-soft">
                  <h2 className="text-base font-semibold">Explorer le parcours</h2>
                  <div className="flex flex-col gap-1">
                    {experiencesEnabled ? (
                      <Button asChild variant="ghost" className="justify-between">
                        <Link to="/experiences">
                          Expériences professionnelles
                          <ArrowRight aria-hidden="true" />
                        </Link>
                      </Button>
                    ) : null}
                    {educationsEnabled ? (
                      <Button asChild variant="ghost" className="justify-between">
                        <Link to="/formations">
                          Formations et certifications
                          <ArrowRight aria-hidden="true" />
                        </Link>
                      </Button>
                    ) : null}
                  </div>
                </Card>
              </Reveal>
            ) : null}
          </aside>
        </div>
      </section>

      <CtaBanner />
    </>
  )
}
