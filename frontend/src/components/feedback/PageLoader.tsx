import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PageLoaderProps {
  label?: string
  className?: string
}

/** Indicateur de chargement (vérification de session, page en cours de chargement…). */
export function PageLoader({ label = 'Chargement.', className }: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex min-h-svh flex-col items-center justify-center gap-3 bg-background text-muted-foreground',
        className,
      )}
    >
      <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </div>
  )
}
