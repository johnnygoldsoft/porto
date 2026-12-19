interface PageHeaderProps {
  title: string
  description?: string
}

/** En-tête de page publique (titre + description), aligné sur le conteneur. */
export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="relative isolate overflow-hidden border-b border-border bg-card">
      {/* Halos décoratifs très discrets, animés lentement (figés si mouvement réduit). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="ambient-orb absolute -top-24 right-[-6%] size-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="ambient-orb absolute -bottom-32 left-[10%] size-56 rounded-full bg-accent-foreground/[0.07] blur-3xl [animation-delay:-7s] [animation-duration:22s]" />
      </div>

      <div className="container-page relative py-12 sm:py-16">
        <h1 className="animate-enter-up max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p
            className="animate-enter-up mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            style={{ animationDelay: '90ms' }}
          >
            {description}
          </p>
        ) : null}
      </div>
    </header>
  )
}
