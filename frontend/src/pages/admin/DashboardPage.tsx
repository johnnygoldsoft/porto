import { FileEdit, FolderKanban, Mail, Wrench, type LucideIcon } from 'lucide-react'
import { QueryError } from '@/components/feedback/QueryError'
import { AdminPageHeader } from '@/components/shared/AdminPageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/features/auth/hooks'
import { useDashboard } from '@/features/dashboard/hooks'
import { usePageTitle } from '@/hooks/use-page-title'

interface StatCardProps {
  title: string
  value: string
  description: string
  icon: LucideIcon
}

function StatCard({ title, value, description, icon: Icon }: StatCardProps) {
  return (
    <Card className="shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </CardHeader>
      <CardContent className="space-y-1">
        <p className="text-3xl font-semibold tracking-tight">{value}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}

export function DashboardPage() {
  usePageTitle('Tableau de bord — Administration')

  const { data: user } = useCurrentUser()
  const { data, isPending, isError, error, refetch } = useDashboard()

  return (
    <div>
      <AdminPageHeader
        title="Tableau de bord"
        description={
          user?.name
            ? `Bonjour ${user.name}. Voici un aperçu des contenus et des messages du portfolio.`
            : 'Aperçu des contenus et des messages du portfolio.'
        }
      />

      {isError ? (
        <QueryError
          error={error}
          onRetry={() => void refetch()}
          title="Les indicateurs n'ont pas pu être chargés"
        />
      ) : null}

      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : null}

      {data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Projets publiés"
            value={String(data.projects.published)}
            description={`${data.projects.total} projet(s) au total`}
            icon={FolderKanban}
          />
          <StatCard
            title="Brouillons"
            value={String(data.projects.drafts)}
            description="Projets non publiés"
            icon={FileEdit}
          />
          <StatCard
            title="Messages non lus"
            value={String(data.messages.unread)}
            description={`${data.messages.total} message(s) reçu(s)`}
            icon={Mail}
          />
          <StatCard
            title="Compétences actives"
            value={String(data.skills.active)}
            description={`${data.skills.total} compétence(s) au total`}
            icon={Wrench}
          />
        </div>
      ) : null}

      <p className="mt-6 text-sm text-muted-foreground">
        Les indicateurs détaillés et l&apos;activité récente seront ajoutés lors de la construction
        complète du tableau de bord.
      </p>
    </div>
  )
}
