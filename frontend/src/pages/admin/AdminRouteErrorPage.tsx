import { AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react'
import { Link, useRouteError } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { getErrorMessage } from '@/lib/errors'

/**
 * Écran d'erreur des pages d'administration : conserve la navigation latérale
 * et propose un rechargement plutôt que d'afficher une page blanche.
 */
export function AdminRouteErrorPage() {
  const error = useRouteError()

  return (
    <div className="enter-stagger mx-auto w-full max-w-2xl py-8">
      <Card className="group shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-primary/15 hover:shadow-lifted">
        <CardHeader>
          <span className="mb-2 flex size-11 items-center justify-center rounded-lg bg-destructive/10 text-destructive transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:group-hover:scale-100">
            <AlertTriangle className="size-5" aria-hidden="true" />
          </span>
          <CardTitle>Cette page n&apos;a pas pu être affichée</CardTitle>
          <CardDescription>{getErrorMessage(error)}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Vos données n&apos;ont pas été modifiées. Rechargez la page pour réessayer.
          </p>
        </CardContent>
        <CardFooter className="gap-2">
          <Button type="button" onClick={() => window.location.reload()}>
            <RefreshCw aria-hidden="true" />
            Recharger
          </Button>
          <Button asChild variant="outline">
            <Link to="/admin">
              <ArrowLeft aria-hidden="true" />
              Tableau de bord
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
