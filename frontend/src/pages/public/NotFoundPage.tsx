import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { usePageMeta } from '@/hooks/use-page-meta'

export function NotFoundPage() {
  usePageMeta({
    title: 'Page introuvable',
    description: "La page demandée n'existe pas ou n'est plus disponible.",
    noindex: true,
  })

  return (
    <section className="section-padding">
      <div className="container-page enter-stagger flex max-w-2xl flex-col items-start">
        <p className="text-sm font-medium text-primary">Erreur 404</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Cette page n&apos;existe pas</h1>
        <p className="mt-4 text-muted-foreground">
          Le lien est peut-être obsolète ou l&apos;adresse comporte une erreur.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/">Retour à l&apos;accueil</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/projets">Voir les projets</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
