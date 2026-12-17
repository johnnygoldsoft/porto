import { AdminPageHeader } from '@/components/shared/AdminPageHeader'
import { Card } from '@/components/ui/card'
import { usePageTitle } from '@/hooks/use-page-title'

interface AdminPlaceholderPageProps {
  title: string
  description: string
}

/**
 * Section d'administration temporaire : le layout, la navigation et la
 * protection des routes sont opérationnels, les écrans de gestion complets
 * sont construits en Phase 5.
 */
export function AdminPlaceholderPage({ title, description }: AdminPlaceholderPageProps) {
  usePageTitle(`${title} — Administration`)

  return (
    <div>
      <AdminPageHeader title={title} description={description} />

      <Card className="border-dashed px-6 py-12 text-center">
        <p className="font-medium text-foreground">Écran en préparation</p>
        <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
          Cet espace de gestion sera construit avec les endpoints d&apos;administration déjà disponibles.
        </p>
      </Card>
    </div>
  )
}
