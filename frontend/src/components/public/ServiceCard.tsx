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
    <Card
      className={cn(
        'group h-full gap-4 p-6 shadow-soft transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-primary/20 hover:shadow-lifted motion-reduce:hover:translate-y-0',
        className,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-110 motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100">
        <AppIcon name={service.icon} className="size-5" />
      </span>
      <div className="space-y-2">
        <h3 className="text-base leading-snug font-semibold">{service.title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{service.description}</p>
      </div>
    </Card>
  )
}
