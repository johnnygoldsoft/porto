import { MessageCircle, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '@/components/shared/Reveal'
import { Button } from '@/components/ui/button'
import { usePortfolio } from '@/features/portfolio/hooks'
import { buildWhatsAppUrl } from '@/lib/format'
import { isSectionEnabled } from '@/lib/sections'
import { cn } from '@/lib/utils'

interface CtaBannerProps {
  title?: string
  description?: string
  className?: string
}

/**
 * Bandeau d'appel à l'action réutilisé en bas des pages publiques.
 * Masqué automatiquement si la section contact est désactivée.
 */
export function CtaBanner({
  title = 'Un projet en tête ? Discutons-en.',
  description,
  className,
}: CtaBannerProps) {
  const { data } = usePortfolio()
  const settings = data?.settings
  const profile = data?.profile

  if (settings && !isSectionEnabled(settings, 'contact')) {
    return null
  }

  const whatsappUrl = profile?.phone_public ? buildWhatsAppUrl(profile.phone_public) : null
  const text =
    description ??
    profile?.availability ??
    'Présentez-moi votre besoin : je vous réponds avec plaisir.'

  return (
    <section className={cn('pb-16 sm:pb-20 lg:pb-24', className)} aria-labelledby="cta-heading">
      <Reveal className="container-page">
        <div className="relative isolate overflow-hidden rounded-2xl border border-border bg-card px-6 py-10 shadow-soft sm:px-10 sm:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="ambient-orb absolute -top-24 -right-20 size-64 rounded-full bg-primary/10 blur-3xl" />
            <div className="ambient-orb absolute -bottom-28 -left-16 size-56 rounded-full bg-accent-foreground/[0.08] blur-3xl [animation-delay:-6s] [animation-duration:21s]" />
          </div>

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <h2 id="cta-heading" className="text-2xl sm:text-3xl">
                {title}
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">{text}</p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link to="/contact">
                  <Send aria-hidden="true" />
                  Me contacter
                </Link>
              </Button>
              {whatsappUrl ? (
                <Button asChild size="lg" variant="outline">
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle aria-hidden="true" />
                    WhatsApp
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
