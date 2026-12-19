import { Building2, CalendarDays, MapPin } from 'lucide-react'
import { Reveal } from '@/components/shared/Reveal'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { formatPeriod } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Experience } from '@/types/entities'

interface ExperienceTimelineProps {
  items: Experience[]
  className?: string
}

/** Timeline verticale d'expériences professionnelles (poste, organisation, période, contrat). */
export function ExperienceTimeline({ items, className }: ExperienceTimelineProps) {
  return (
    <ol
      className={cn(
        'relative ml-1.5 space-y-6 border-l-2 border-border pl-6 sm:ml-2 sm:pl-8',
        className,
      )}
    >
      {items.map((experience, index) => {
        const period = formatPeriod(experience.start_date, experience.end_date, experience.is_current)

        return (
          <Reveal
            as="li"
            key={experience.id}
            delay={Math.min(index * 80, 320)}
            className="relative"
          >
            <span
              aria-hidden="true"
              className="absolute top-6 -left-[calc(1.5rem+7px)] size-3 rounded-full border-2 border-background bg-primary sm:-left-[calc(2rem+7px)]"
            />

            <Card className="gap-3 p-5 shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-primary/15 hover:shadow-lifted sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="min-w-0 space-y-1.5">
                  <h3 className="text-lg leading-snug">{experience.position}</h3>
                  <p className="flex items-start gap-2 text-sm font-medium text-foreground/90">
                    <Building2
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span>{experience.organization}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {experience.is_current ? (
                    <Badge variant="outline" className="border-success/30 bg-success/10 text-success">
                      En cours
                    </Badge>
                  ) : null}
                  {experience.contract_type ? (
                    <Badge variant="secondary">{experience.contract_type}</Badge>
                  ) : null}
                </div>
              </div>

              {period || experience.location ? (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  {period ? (
                    <p className="flex items-center gap-2">
                      <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                      <span>{period}</span>
                    </p>
                  ) : null}
                  {experience.location ? (
                    <p className="flex items-center gap-2">
                      <MapPin className="size-4 shrink-0" aria-hidden="true" />
                      <span>{experience.location}</span>
                    </p>
                  ) : null}
                </div>
              ) : null}

              {experience.description ? (
                <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                  {experience.description}
                </p>
              ) : null}
            </Card>
          </Reveal>
        )
      })}
    </ol>
  )
}
