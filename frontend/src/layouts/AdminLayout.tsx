import { ExternalLink, LogOut } from 'lucide-react'
import { Suspense, useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { PageLoader } from '@/components/feedback/PageLoader'
import { BrandMark } from '@/components/shared/BrandMark'
import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
import { useCurrentUser, useLogout } from '@/features/auth/hooks'
import { usePortfolio } from '@/features/portfolio/hooks'
import { useNoindex } from '@/hooks/use-page-meta'
import { FALLBACK_SITE_NAME } from '@/lib/constants'
import { getErrorMessage } from '@/lib/errors'
import { getInitials } from '@/lib/format'
import { adminNavItems, findAdminPageTitle, isAdminNavItemActive } from './admin-nav'

/** Ferme la navigation mobile (feuille) dès qu'un lien change de page. */
function CloseMobileSidebarOnNavigate() {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()

  useEffect(() => {
    setOpenMobile(false)
  }, [pathname, setOpenMobile])

  return null
}

/** Coquille du dashboard : sidebar rétractable, fil d'Ariane, menu du compte. */
export function AdminLayout() {
  useNoindex()

  const { data: user } = useCurrentUser()
  const { data: portfolio } = usePortfolio()
  const logout = useLogout()
  const location = useLocation()
  const navigate = useNavigate()

  const siteName = portfolio?.settings.site_name ?? FALLBACK_SITE_NAME
  const pageTitle = findAdminPageTitle(location.pathname)
  const initials = user ? getInitials(user.name) : ''

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        toast.success('Vous êtes déconnecté.')
        navigate('/admin/connexion', { replace: true })
      },
      onError: (error) => {
        toast.error(getErrorMessage(error))
      },
    })
  }

  return (
    <SidebarProvider>
      <CloseMobileSidebarOnNavigate />
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link to="/admin" className="group gap-2.5">
                  <BrandMark
                    name={siteName}
                    logoUrl={portfolio?.settings.logo_url}
                    className="transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-105 motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100"
                  />
                  <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate text-sm font-semibold">{siteName}</span>
                    <span className="truncate text-xs text-muted-foreground">Administration</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Gestion</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {adminNavItems.map((item) => {
                  const active = isAdminNavItemActive(location.pathname, item)

                  return (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                        <NavLink
                          to={item.to}
                          end={item.end}
                          className="relative gap-2.5 after:absolute after:inset-y-1.5 after:left-0 after:w-[3px] after:rounded-r-full after:bg-sidebar-primary after:opacity-0 after:transition-opacity after:duration-200 data-[active=true]:after:opacity-100"
                        >
                          <item.icon aria-hidden="true" />
                          <span>{item.title}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Voir le site">
                <Link to="/" className="gap-2.5">
                  <ExternalLink aria-hidden="true" />
                  <span>Voir le site</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset tabIndex={-1} className="focus:outline-none">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-background/90 px-4 backdrop-blur-md transition-colors duration-300 supports-[backdrop-filter]:bg-background/85 sm:px-6">
          <SidebarTrigger className="-ml-1" aria-label="Afficher ou masquer la navigation" />
          <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-5" />

          <Breadcrumb className="min-w-0">
            <BreadcrumbList>
              <BreadcrumbItem className="hidden sm:block">
                <BreadcrumbLink asChild>
                  <Link to="/admin">Administration</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:block" />
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="truncate">{pageTitle}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-9 gap-2 px-2" aria-label="Menu du compte">
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-36 truncate text-sm font-medium md:inline">{user?.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="space-y-0.5">
                  <span className="block truncate text-sm font-medium">{user?.name}</span>
                  <span className="block truncate text-xs font-normal text-muted-foreground">{user?.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/">
                    <ExternalLink aria-hidden="true" />
                    Voir le site
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" disabled={logout.isPending} onSelect={handleLogout}>
                  <LogOut aria-hidden="true" />
                  {logout.isPending ? 'Déconnexion…' : 'Se déconnecter'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<PageLoader label="Chargement de la page…" className="min-h-[50svh]" />}>
            {/* Transition d'entrée rejouée à chaque changement de page d'administration. */}
            <div key={location.pathname} className="page-enter">
              <Outlet />
            </div>
          </Suspense>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
