import { Loader2 } from 'lucide-react'

interface PageLoaderProps {
  label?: string
}

/** Indicateur de chargement pleine page (vérification de session, etc.). */
export function PageLoader({ label = 'Chargement…' }: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-svh flex-col items-center justify-center gap-3 bg-background text-muted-foreground"
    >
      <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </div>
  )
}
