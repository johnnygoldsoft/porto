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
        'animate-enter-fade flex min-h-svh flex-col items-center justify-center gap-3 bg-background text-muted-foreground',
        className,
      )}
    >
      <span className="relative flex size-11 items-center justify-center" aria-hidden="true">
        {/* Halo qui pulse doucement derrière l'indicateur (désactivé si mouvement réduit). */}
        <span className="absolute inset-0 rounded-full bg-primary/10 motion-safe:animate-ping motion-safe:[animation-duration:1.8s]" />
        <Loader2 className="relative size-6 animate-spin text-primary" aria-hidden="true" />
      </span>
      <span className="text-sm">{label}</span>
    </div>
  )
}
