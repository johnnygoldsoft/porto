import { getInitials } from '@/lib/format'
import { cn } from '@/lib/utils'

interface BrandMarkProps {
  name: string
  logoUrl?: string | null
  className?: string
}

/**
 * Logo de la marque : image administrable si elle existe, sinon monogramme
 * sobre (première lettre du nom du site) construit avec les tokens du thème.
 */
export function BrandMark({ name, logoUrl, className }: BrandMarkProps) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt=""
        aria-hidden="true"
        className={cn('size-8 shrink-0 rounded-lg object-contain', className)}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground',
        className,
      )}
    >
      {getInitials(name).charAt(0)}
    </span>
  )
}
