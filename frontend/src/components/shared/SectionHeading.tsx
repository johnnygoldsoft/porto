import type { ReactNode } from 'react'
import { Reveal } from '@/components/shared/Reveal'
import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
  /** Identifiant du titre, à référencer via `aria-labelledby` sur la section. */
  titleId?: string
  className?: string
}

/** En-tête de section publique : surtitre, titre, description et action éventuelle. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  titleId,
  className,
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        'flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8',
        className,
      )}
    >
      <div className="max-w-2xl">
        {eyebrow ? <p className="text-sm font-medium text-primary">{eyebrow}</p> : null}
        <h2 id={titleId} className={cn('text-2xl sm:text-3xl', eyebrow ? 'mt-2' : undefined)}>
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </Reveal>
  )
}
