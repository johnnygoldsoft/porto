import {
  ArrowRight,
  BriefcaseBusiness,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Handshake,
  Mail,
  RefreshCw,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { QueryError } from '@/components/feedback/QueryError'
import { AdminPageHeader } from '@/components/shared/AdminPageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/features/auth/hooks'
import { useDashboard } from '@/features/dashboard/hooks'
import { usePageTitle } from '@/hooks/use-page-title'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: number
  description: string
  icon: LucideIcon
}

function StatCard({ title, value, description, icon: Icon }: StatCardProps) {
  return (
    <Card className="group gap-4 py-5 shadow-soft transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/15 hover:shadow-lifted motion-reduce:hover:translate-y-0">
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-5">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </CardHeader>
      <CardContent className="space-y-1 px-5">
        <p className="text-3xl font-semibold tracking-tight">{value}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count > 1 ? plural : singular}`
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Chargement du tableau de bord">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  )
}

export function DashboardPage() {
  usePageTitle('Tableau de bord — Administration')

  const { data: user } = useCurrentUser()
  const { data, isPending, isError, error, refetch, isFetching } = useDashboard()

  return (
    <div>
      <AdminPageHeader
        title="Tableau de bord"
        description={
          user?.name
            ? `Bonjour ${user.name}. Voici un aperçu des contenus et des messages du portfolio.`
            : 'Aperçu des contenus et des messages du portfolio.'
        }
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={cn(isFetching && 'animate-spin')} aria-hidden="true" />
              Actualiser
            </Button>
            <Button asChild variant="outline">
              <Link to="/">
                <ExternalLink aria-hidden="true" />
                Voir le site
              </Link>
            </Button>
          </>
        }
      />

      {isError ? (
        <QueryError
          error={error}
          onRetry={() => void refetch()}
          title="Les indicateurs n'ont pas pu être chargés"
          className="mb-6"
        />
      ) : null}

      {isPending ? <DashboardSkeleton /> : null}

      {data ? (
        <div className="space-y-6">
          <div className="list-enter grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Projets"
              value={data.projects.total}
              description={`${pluralize(data.projects.published, 'publié', 'publiés')} · ${pluralize(data.projects.drafts, 'brouillon', 'brouillons')}`}
              icon={FolderKanban}
            />
            <StatCard
              title="Messages non lus"
              value={data.messages.unread}
              description={`${pluralize(data.messages.total, 'message reçu', 'messages reçus')} · ${data.messages.archived} archivé${data.messages.archived > 1 ? 's' : ''}`}
              icon={Mail}
            />
            <StatCard
              title="Compétences actives"
              value={data.skills.active}
              description={`sur ${pluralize(data.skills.total, 'compétence enregistrée', 'compétences enregistrées')}`}
              icon={Wrench}
            />
            <StatCard
              title="Expériences"
              value={data.experiences}
              description="Postes et missions du parcours professionnel"
              icon={BriefcaseBusiness}
            />
            <StatCard
              title="Formations et certifications"
              value={data.educations}
              description="Diplômes, formations et certificats enregistrés"
              icon={GraduationCap}
            />
            <StatCard
              title="Services actifs"
              value={data.services.active}
              description={`sur ${pluralize(data.services.total, 'service enregistré', 'services enregistrés')}`}
              icon={Handshake}
            />
          </div>

          <div className="list-enter grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="gap-4 shadow-soft">
              <CardHeader className="px-5 sm:px-6">
                <CardTitle>Derniers messages reçus</CardTitle>
                <CardDescription>
                  Les cinq derniers messages envoyés depuis le formulaire de contact.
                </CardDescription>
              </CardHeader>
              <CardContent className="px-3 sm:px-4">
                {data.recent_messages.length === 0 ? (
                  <div className="mx-2 rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                    Aucun message reçu pour le moment.
                  </div>
                ) : (
                  <ul className="list-enter divide-y divide-border">
                    {data.recent_messages.map((message) => (
                      <li key={message.id}>
                        <Link
                          to="/admin/messages"
                          className="flex flex-col gap-1.5 rounded-md px-2 py-3 transition-colors hover:bg-muted/60 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                        >
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 text-sm font-medium">
                              {!message.is_read && !message.archived_at ? (
                                <span
                                  className="size-2 shrink-0 rounded-full bg-warning"
                                  aria-label="Message non lu"
                                />
                              ) : null}
                              <span className="truncate">{message.subject}</span>
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {message.name} · {message.email}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            {message.archived_at ? (
                              <Badge variant="outline">Archivé</Badge>
                            ) : !message.is_read ? (
                              <Badge className="border-warning/25 bg-warning/10 text-warning">
                                Non lu
                              </Badge>
                            ) : null}
                            <span className="text-xs whitespace-nowrap text-muted-foreground">
                              {formatDateTime(message.created_at) ?? '—'}
                            </span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button asChild variant="link" size="sm" className="px-0">
                  <Link to="/admin/messages">
                    Gérer les messages
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>

            <Card className="gap-4 shadow-soft">
              <CardHeader className="px-5 sm:px-6">
                <CardTitle>Derniers projets</CardTitle>
                <CardDescription>
                  Les cinq projets les plus récemment ajoutés ou modifiés.
                </CardDescription>
              </CardHeader>
              <CardContent className="px-3 sm:px-4">
                {data.recent_projects.length === 0 ? (
                  <div className="mx-2 rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                    Aucun projet enregistré pour le moment.
                  </div>
                ) : (
                  <ul className="list-enter divide-y divide-border">
                    {data.recent_projects.map((project) => (
                      <li key={project.id}>
                        <Link
                          to="/admin/projets"
                          className="flex items-center justify-between gap-4 rounded-md px-2 py-3 transition-colors hover:bg-muted/60"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{project.title}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {project.category || 'Sans catégorie'}
                              {project.created_at
                                ? ` · ${formatDateTime(project.created_at) ?? ''}`
                                : ''}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            {project.is_featured ? (
                              <Badge variant="outline">À la une</Badge>
                            ) : null}
                            {project.is_published ? (
                              <Badge className="border-success/25 bg-success/10 text-success">
                                Publié
                              </Badge>
                            ) : (
                              <Badge className="border-warning/25 bg-warning/10 text-warning">
                                Brouillon
                              </Badge>
                            )}
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button asChild variant="link" size="sm" className="px-0">
                  <Link to="/admin/projets">
                    Gérer les projets
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  )
}
