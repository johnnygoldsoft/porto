import { AlertCircle, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/errors'
import { cn } from '@/lib/utils'

interface QueryErrorProps {
  error: unknown
  onRetry?: () => void
  title?: string
  className?: string
}

/** Bloc d'erreur explicite pour un chargement de données, avec bouton Réessayer. */
export function QueryError({ error, onRetry, title = 'Chargement impossible', className }: QueryErrorProps) {
  return (
    <div
      role="alert"
      className={cn(
        'animate-enter-up flex flex-col items-start gap-4 rounded-xl border border-destructive/25 bg-destructive/5 p-5 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
        <div className="min-w-0 space-y-1">
          <p className="font-medium text-foreground">{title}</p>
          <p className="text-sm text-muted-foreground">{getErrorMessage(error)}</p>
        </div>
      </div>

      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="shrink-0">
          <RotateCcw aria-hidden="true" />
          Réessayer
        </Button>
      ) : null}
    </div>
  )
}
