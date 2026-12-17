import { Card } from '@/components/ui/card'
import { AppIcon } from '@/components/shared/AppIcon'
import { cn } from '@/lib/utils'
import type { Service } from '@/types/entities'

interface ServiceCardProps {
  service: Service
  className?: string
}

/** Carte de service : icône administrable (ou repli sobre), titre et description. */
export function ServiceCard({ service, className }: ServiceCardProps) {
  return (
    <Card className={cn('h-full gap-4 p-6 shadow-soft', className)}>
      <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-accent-foreground">
        <AppIcon name={service.icon} className="size-5" />
      </span>
      <div className="space-y-2">
        <h3 className="text-base leading-snug font-semibold">{service.title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{service.description}</p>
      </div>
    </Card>
  )
}
