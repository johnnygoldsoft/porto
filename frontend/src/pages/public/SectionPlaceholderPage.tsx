import { PageHeader } from '@/components/shared/PageHeader'
import { Card } from '@/components/ui/card'
import { usePageTitle } from '@/hooks/use-page-title'

interface SectionPlaceholderPageProps {
  title: string
  description: string
}

/**
 * Page publique temporaire : la structure de navigation et le layout sont en
 * place, le contenu réel est branché en Phase 4.
 */
export function SectionPlaceholderPage({ title, description }: SectionPlaceholderPageProps) {
  usePageTitle(title)

  return (
    <>
      <PageHeader title={title} description={description} />

      <section className="section-padding">
        <div className="container-page">
          <Card className="border-dashed px-6 py-12 text-center">
            <p className="font-medium text-foreground">Contenu en préparation</p>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
              Cette page sera complétée avec les données réelles fournies par l&apos;API lors de la
              construction du site public.
            </p>
          </Card>
        </div>
      </section>
    </>
  )
}
