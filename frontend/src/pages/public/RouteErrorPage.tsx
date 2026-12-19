import { AlertTriangle, Home, RefreshCw } from 'lucide-react'
import { Link, useRouteError } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { usePageMeta } from '@/hooks/use-page-meta'
import { getErrorMessage } from '@/lib/errors'

/**
 * Dernier filet de sécurité du site public : si une page lève une erreur
 * inattendue, on affiche un message clair au lieu d'une page blanche.
 */
export function RouteErrorPage() {
  usePageMeta({
    title: 'Erreur inattendue',
    description: "Une erreur inattendue s'est produite. Rechargez la page ou revenez à l'accueil.",
    noindex: true,
  })
  const error = useRouteError()

  return (
    <main className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-background px-4 py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="ambient-orb absolute -top-24 right-[8%] size-72 rounded-full bg-destructive/10 blur-3xl" />
        <div className="ambient-orb absolute -bottom-28 left-[6%] size-64 rounded-full bg-primary/10 blur-3xl [animation-delay:-6s] [animation-duration:22s]" />
      </div>
      <div className="enter-stagger w-full max-w-lg space-y-6 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Une erreur inattendue est survenue
          </h1>
          <p className="text-muted-foreground">{getErrorMessage(error)}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={() => window.location.reload()}>
            <RefreshCw aria-hidden="true" />
            Recharger la page
          </Button>
          <Button asChild variant="outline">
            <Link to="/">
              <Home aria-hidden="true" />
              Retour à l&apos;accueil
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
