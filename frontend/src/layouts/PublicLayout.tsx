import { Globe, Mail, Menu, MessageCircle, Phone } from 'lucide-react'
import { Suspense, useEffect, useState, type ComponentType } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { PageLoader } from '@/components/feedback/PageLoader'
import { BrandMark } from '@/components/shared/BrandMark'
import { Reveal } from '@/components/shared/Reveal'
import { GitHubIcon, LinkedInIcon } from '@/components/shared/SocialIcons'
import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { usePortfolio } from '@/features/portfolio/hooks'
import { FALLBACK_SITE_NAME } from '@/lib/constants'
import { buildWhatsAppUrl } from '@/lib/format'
import { isSectionEnabled } from '@/lib/sections'
import { cn } from '@/lib/utils'
import { publicFooterNavItems, publicNavItems } from './public-nav'

interface SocialLink {
  href: string
  label: string
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
}

export function PublicLayout() {
  const { data: portfolio } = usePortfolio()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  // Compacte visuellement l'en-tête collant dès que la page défile.
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Ferme le menu mobile dès que la route change (y compris via le bouton
  // précédent du navigateur), sans effet ni rendu supplémentaire.
  const [menuPathname, setMenuPathname] = useState(location.pathname)
  if (menuPathname !== location.pathname) {
    setMenuPathname(location.pathname)
    if (mobileMenuOpen) {
      setMobileMenuOpen(false)
    }
  }

  const settings = portfolio?.settings
  const profile = portfolio?.profile
  const siteName = settings?.site_name ?? FALLBACK_SITE_NAME
  const year = new Date().getFullYear()

  const visibleNavItems = publicNavItems.filter(
    (item) => !item.section || isSectionEnabled(settings, item.section),
  )
  const footerNavItems = publicFooterNavItems.filter(
    (item) => !item.section || isSectionEnabled(settings, item.section),
  )
  const contactEnabled = isSectionEnabled(settings, 'contact')

  const socialLinks: SocialLink[] = []

  if (profile?.github_url) {
    socialLinks.push({ href: profile.github_url, label: 'GitHub', icon: GitHubIcon })
  }
  if (profile?.linkedin_url) {
    socialLinks.push({ href: profile.linkedin_url, label: 'LinkedIn', icon: LinkedInIcon })
  }
  if (profile?.website_url) {
    socialLinks.push({ href: profile.website_url, label: 'Site personnel', icon: Globe })
  }
  if (profile?.email_public) {
    socialLinks.push({ href: `mailto:${profile.email_public}`, label: 'Email', icon: Mail })
  }
  if (profile?.phone_public) {
    const whatsappUrl = buildWhatsAppUrl(profile.phone_public)
    if (whatsappUrl) {
      socialLinks.push({ href: whatsappUrl, label: 'WhatsApp', icon: MessageCircle })
    }
    socialLinks.push({ href: `tel:${profile.phone_public.replace(/\s+/g, '')}`, label: 'Téléphone', icon: Phone })
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Aller au contenu
      </a>

      <header
        className={cn(
          'sticky top-0 z-30 border-b bg-background/90 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 supports-[backdrop-filter]:bg-background/80',
          scrolled ? 'border-border shadow-soft' : 'border-transparent',
        )}
      >
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-2.5 rounded-md"
            aria-label={`${siteName} — Accueil`}
          >
            <BrandMark
              name={siteName}
              logoUrl={settings?.logo_url}
              className="transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-105 motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100"
            />
            <span className="truncate text-base font-semibold tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary sm:text-lg">
              {siteName}
            </span>
          </Link>

          <nav aria-label="Navigation principale" className="hidden items-center gap-0.5 xl:flex">
            {visibleNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-[color,background-color] duration-200 hover:bg-accent hover:text-accent-foreground',
                    isActive && 'bg-accent text-accent-foreground',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            {contactEnabled ? (
              <Button asChild className="hidden sm:inline-flex">
                <Link to="/contact">Discutons de votre projet</Link>
              </Button>
            ) : null}

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="xl:hidden" aria-label="Ouvrir le menu">
                  <Menu aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex w-72 flex-col">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2.5">
                    <BrandMark name={siteName} logoUrl={settings?.logo_url} />
                    {siteName}
                  </SheetTitle>
                  <SheetDescription className="sr-only">Navigation principale du site</SheetDescription>
                </SheetHeader>

                <nav aria-label="Navigation mobile" className="flex flex-col gap-1 px-4">
                  {visibleNavItems.map((item, index) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      style={{ animationDelay: `${100 + index * 40}ms` }}
                      className={({ isActive }) =>
                        cn(
                          'animate-enter-up rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-accent hover:text-accent-foreground',
                          isActive && 'bg-accent text-accent-foreground',
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </nav>

                {contactEnabled ? (
                  <SheetFooter className="mt-auto">
                    <Button asChild className="w-full">
                      <Link to="/contact">Discutons de votre projet</Link>
                    </Button>
                  </SheetFooter>
                ) : null}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main id="contenu" tabIndex={-1} className="flex-1 focus:outline-none">
        <Suspense fallback={<PageLoader label="Chargement de la page…" className="min-h-[60svh]" />}>
          {/* La clé force une petite transition d'entrée à chaque changement de page. */}
          <div key={location.pathname} className="page-enter">
            <Outlet />
          </div>
        </Suspense>
      </main>

      <Reveal as="footer" className="border-t border-border bg-card">
        <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="max-w-md space-y-3">
            <Link to="/" className="flex items-center gap-2.5 rounded-md">
              <BrandMark name={siteName} logoUrl={settings?.logo_url} />
              <span className="text-base font-semibold tracking-tight">{siteName}</span>
            </Link>
            {settings?.footer_text ? (
              <p className="text-sm leading-relaxed text-muted-foreground">{settings.footer_text}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <nav aria-label="Navigation de pied de page" className="space-y-3">
              <p className="text-sm font-medium text-foreground">Navigation</p>
              <ul className="space-y-2">
                {footerNavItems.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground">Contact</p>
              <ul className="space-y-2">
                {profile?.email_public ? (
                  <li>
                    <a
                      href={`mailto:${profile.email_public}`}
                      className="rounded-sm text-sm break-all text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {profile.email_public}
                    </a>
                  </li>
                ) : null}
                {profile?.phone_public ? (
                  <li>
                    <a
                      href={`tel:${profile.phone_public.replace(/\s+/g, '')}`}
                      className="rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {profile.phone_public}
                    </a>
                  </li>
                ) : null}
                {profile?.location ? (
                  <li className="text-sm text-muted-foreground">{profile.location}</li>
                ) : null}
              </ul>

              {socialLinks.length > 0 ? (
                <ul className="flex flex-wrap items-center gap-1 pt-1">
                  {socialLinks.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target={link.href.startsWith('http') ? '_blank' : undefined}
                        rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        aria-label={link.label}
                        title={link.label}
                        className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                      >
                        <link.icon className="size-4" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </div>

        <div className="border-t border-border">
          <div className="container-page flex flex-col gap-2 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {siteName}. Tous droits réservés.
            </p>
            <p>{profile?.location ?? 'Portfolio personnel'}</p>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
