import { Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/feedback/EmptyState'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'

interface SectionDisabledProps {
  title: string
}

/** Affiché lorsqu'une section publique a été désactivée dans les paramètres du site. */
export function SectionDisabled({ title }: SectionDisabledProps) {
  return (
    <>
      <PageHeader title={title} />
      <section className="section-padding">
        <div className="container-page">
          <EmptyState
            icon={Lock}
            title="Cette section n'est pas disponible pour le moment"
            description="Son contenu a été désactivé dans l'administration du site."
            action={
              <Button asChild variant="outline">
                <Link to="/">Retour à l'accueil</Link>
              </Button>
            }
          />
        </div>
      </section>
    </>
  )
}
