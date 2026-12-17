import { ArrowLeft, RefreshCw, ShieldAlert } from 'lucide-react'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { PageLoader } from '@/components/feedback/PageLoader'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { getErrorMessage } from '@/lib/errors'
import type { User } from '@/types/entities'
import { useCurrentUser, useLogout } from './hooks'

function SessionCheckError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md shadow-soft">
        <CardHeader>
          <CardTitle>Connexion au serveur impossible</CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardFooter className="gap-2">
          <Button type="button" onClick={onRetry}>
            <RefreshCw aria-hidden="true" />
            Réessayer
          </Button>
          <Button asChild variant="outline">
            <Link to="/">
              <ArrowLeft aria-hidden="true" />
              Retour au site
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

function ForbiddenPanel({ user }: { user: User }) {
  const logout = useLogout()
  const navigate = useNavigate()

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
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md shadow-soft">
        <CardHeader>
          <span className="mb-2 flex size-11 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <ShieldAlert className="size-5" aria-hidden="true" />
          </span>
          <CardTitle>Accès refusé</CardTitle>
          <CardDescription>
            Le compte {user.email} n&apos;a pas les droits d&apos;administration.
          </CardDescription>
        </CardHeader>
        <CardFooter className="gap-2">
          <Button type="button" variant="destructive" onClick={handleLogout} disabled={logout.isPending}>
            {logout.isPending ? 'Déconnexion…' : 'Se déconnecter'}
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Retour au site</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

/**
 * Protège les routes d'administration : vérifie la session Sanctum, redirige
 * vers la page de connexion si nécessaire et refuse les comptes non-admin.
 */
export function RequireAuth() {
  const { data: user, isPending, isError, error, refetch } = useCurrentUser()
  const location = useLocation()
  const from = `${location.pathname}${location.search}`

  if (isPending) {
    return <PageLoader label="Vérification de la session…" />
  }

  if (isError) {
    return <SessionCheckError message={getErrorMessage(error)} onRetry={() => void refetch()} />
  }

  if (!user) {
    return <Navigate to="/admin/connexion" replace state={{ from }} />
  }

  if (user.role !== 'admin') {
    return <ForbiddenPanel user={user} />
  }

  return <Outlet />
}
