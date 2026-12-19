import { CircleCheck, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { ComponentType } from 'react'
import { QueryError } from '@/components/feedback/QueryError'
import { ContactForm } from '@/components/public/ContactForm'
import { PageHeader } from '@/components/shared/PageHeader'
import { Reveal } from '@/components/shared/Reveal'
import { SectionDisabled } from '@/components/shared/SectionDisabled'
import { GitHubIcon, LinkedInIcon } from '@/components/shared/SocialIcons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortfolio } from '@/features/portfolio/hooks'
import { usePageMeta } from '@/hooks/use-page-meta'
import { buildWhatsAppUrl, isSafeHttpUrl } from '@/lib/format'
import { isSectionEnabled } from '@/lib/sections'
import type { Profile } from '@/types/entities'

const PAGE_DESCRIPTION =
  'Un projet, une question ou une collaboration ? Remplissez le formulaire ou utilisez mes coordonnées directes.'

type IconComponent = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>

interface ContactLink {
  label: string
  href: string
  icon: IconComponent
}

function getSocialLinks(profile: Profile): ContactLink[] {
  const links: ContactLink[] = []

  if (isSafeHttpUrl(profile.github_url)) {
    links.push({ label: 'GitHub', href: profile.github_url, icon: GitHubIcon })
  }
  if (isSafeHttpUrl(profile.linkedin_url)) {
    links.push({ label: 'LinkedIn', href: profile.linkedin_url, icon: LinkedInIcon })
  }
  if (isSafeHttpUrl(profile.website_url)) {
    links.push({ label: 'Site personnel', href: profile.website_url, icon: Globe })
  }

  return links
}

function ContactSkeleton() {
  return (
    <>
      <PageHeader title="Contact" description={PAGE_DESCRIPTION} />
      <div
        className="container-page grid items-start gap-8 py-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:py-24"
        aria-busy="true"
        aria-label="Chargement de la page de contact"
      >
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-[34rem] rounded-xl" />
      </div>
    </>
  )
}

export function ContactPage() {
  const { data, isPending, isError, error, refetch } = usePortfolio()
  const profile = data?.profile

  usePageMeta({
    title: data ? `Contact — ${data.settings.site_name}` : 'Contact',
    description: data?.profile?.seo_description ?? data?.settings.seo_global_description,
  })

  if (data && !isSectionEnabled(data.settings, 'contact')) {
    return <SectionDisabled title="Contact" />
  }

  if (isPending) {
    return <ContactSkeleton />
  }

  if (isError) {
    return (
      <>
        <PageHeader title="Contact" description={PAGE_DESCRIPTION} />
        <div className="container-page py-16">
          <QueryError
            error={error}
            onRetry={() => void refetch()}
            title="La page de contact n'a pas pu être chargée"
          />
        </div>
      </>
    )
  }

  const whatsappUrl = profile?.phone_public ? buildWhatsAppUrl(profile.phone_public) : null
  const socialLinks = profile ? getSocialLinks(profile) : []
  const phoneHref = profile?.phone_public ? `tel:${profile.phone_public.replace(/\s+/g, '')}` : null

  return (
    <>
      <PageHeader title="Contact" description={PAGE_DESCRIPTION} />

      <section className="section-padding" aria-label="Formulaire et coordonnées de contact">
        <div
          className={
            profile
              ? 'container-page grid items-start gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]'
              : 'container-page max-w-3xl'
          }
        >
          {profile ? (
            <Reveal as="aside" delay={60} className="space-y-6">
              <Card className="gap-5 p-6 shadow-soft">
                <div className="space-y-1.5">
                  <h2 className="text-xl">Coordonnées</h2>
                  <p className="text-sm text-muted-foreground">
                    Retrouvez-moi directement par email, téléphone ou WhatsApp.
                  </p>
                </div>

                <ul className="space-y-4 text-sm">
                  {profile.email_public ? (
                    <li className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <Mail className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          Email
                        </p>
                        <a
                          href={`mailto:${profile.email_public}`}
                          className="mt-0.5 block break-all font-medium text-foreground transition-colors hover:text-primary"
                        >
                          {profile.email_public}
                        </a>
                      </div>
                    </li>
                  ) : null}

                  {profile.phone_public && phoneHref ? (
                    <li className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <Phone className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          Téléphone / WhatsApp
                        </p>
                        <a
                          href={phoneHref}
                          className="mt-0.5 block font-medium text-foreground transition-colors hover:text-primary"
                        >
                          {profile.phone_public}
                        </a>
                      </div>
                    </li>
                  ) : null}

                  {profile.location ? (
                    <li className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <MapPin className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          Localisation
                        </p>
                        <p className="mt-0.5 font-medium text-foreground">{profile.location}</p>
                        <p className="text-xs text-muted-foreground">
                          Fuseau horaire : {profile.timezone}
                        </p>
                      </div>
                    </li>
                  ) : null}

                  {profile.availability ? (
                    <li className="flex items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <CircleCheck className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                          Disponibilité
                        </p>
                        <p className="mt-0.5 font-medium text-foreground">{profile.availability}</p>
                      </div>
                    </li>
                  ) : null}
                </ul>

                {whatsappUrl ? (
                  <Button asChild className="w-full">
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                      <MessageCircle aria-hidden="true" />
                      Discuter sur WhatsApp
                    </a>
                  </Button>
                ) : null}

                {socialLinks.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                      Réseaux et site
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {socialLinks.map((link) => (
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
          ) : (
            <p className="animate-enter-up mb-6 rounded-xl border border-border bg-card px-5 py-4 text-sm text-muted-foreground shadow-soft">
              Les coordonnées directes ne sont pas encore renseignées, mais vous pouvez déjà
              m&apos;écrire avec le formulaire ci-dessous.
            </p>
          )}

          <Reveal delay={140}>
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle>
                  <h2 className="text-xl">Envoyer un message</h2>
                </CardTitle>
                <CardDescription>
                  Remplissez le formulaire ci-dessous pour m&apos;écrire directement depuis le site.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ContactForm />
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </section>
    </>
  )
}
