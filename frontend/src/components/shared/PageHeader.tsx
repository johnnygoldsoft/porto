interface PageHeaderProps {
  title: string
  description?: string
}

/** En-tête de page publique (titre + description), aligné sur le conteneur. */
export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="container-page py-12 sm:py-16">
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {description}
          </p>
        ) : null}
      </div>
    </header>
  )
}
