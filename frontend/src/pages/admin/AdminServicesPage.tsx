import { zodResolver } from '@hookform/resolvers/zod'
import { Handshake, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { AdminFormDialog } from '@/components/admin/AdminFormDialog'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { AdminPageHeader } from '@/components/shared/AdminPageHeader'
import { AppIcon } from '@/components/shared/AppIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import type { ServicePayload } from '@/features/services/api'
import {
  useAdminServices,
  useCreateAdminService,
  useDeleteAdminService,
  useUpdateAdminService,
} from '@/features/services/hooks'
import { useAdminSettings, useUpdateCollaborationTerms } from '@/features/settings/hooks'
import { usePageTitle } from '@/hooks/use-page-title'
import { toApiError } from '@/lib/errors'
import { applyServerErrors } from '@/lib/forms'
import { AVAILABLE_ICON_NAMES, resolveIcon } from '@/lib/icons'
import { emptyToNull, parseSortOrder, sortOrderSchema } from '@/lib/validation'
import type { AdminService, CollaborationTerms } from '@/types/entities'

const NO_ICON = 'none'

/* -------------------------------------------------------------------------- */
/* Services                                                                   */
/* -------------------------------------------------------------------------- */

const serviceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Le titre est obligatoire.')
    .max(255, 'Le titre ne doit pas dépasser 255 caractères.'),
  slug: z
    .string()
    .trim()
    .max(255, 'Le slug ne doit pas dépasser 255 caractères.')
    .regex(
      /^[A-Za-z0-9_-]*$/,
      'Le slug ne peut contenir que des lettres, chiffres, tirets et underscores.',
    ),
  description: z
    .string()
    .trim()
    .min(1, 'La description est obligatoire.')
    .max(5000, 'La description ne doit pas dépasser 5 000 caractères.'),
  icon: z.string().trim().max(100, "Le nom d'icône ne doit pas dépasser 100 caractères."),
  sort_order: sortOrderSchema,
  is_active: z.boolean(),
})

type ServiceFormValues = z.infer<typeof serviceSchema>

const SERVICE_SERVER_FIELDS = [
  'title',
  'slug',
  'description',
  'icon',
  'sort_order',
  'is_active',
] as const

function toServiceFormValues(service: AdminService | null): ServiceFormValues {
  return {
    title: service?.title ?? '',
    slug: service?.slug ?? '',
    description: service?.description ?? '',
    icon: service?.icon ?? '',
    sort_order: String(service?.sort_order ?? 0),
    is_active: service?.is_active ?? true,
  }
}

function serviceToPayload(service: AdminService): ServicePayload {
  return {
    title: service.title,
    slug: service.slug,
    description: service.description,
    icon: service.icon,
    is_active: service.is_active,
    sort_order: service.sort_order,
  }
}

interface ServiceFormDialogProps {
  service: AdminService | null
  onClose: () => void
}

function ServiceFormDialog({ service, onClose }: ServiceFormDialogProps) {
  const isEdit = service !== null
  const createService = useCreateAdminService()
  const updateService = useUpdateAdminService()
  const isPending = createService.isPending || updateService.isPending

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: toServiceFormValues(service),
  })

  const iconValue = useWatch({ control: form.control, name: 'icon' })
  const resolvedIcon = resolveIcon(iconValue)

  const onSubmit = (values: ServiceFormValues) => {
    const payload: ServicePayload = {
      title: values.title,
      slug: emptyToNull(values.slug),
      description: values.description,
      icon: emptyToNull(values.icon),
      is_active: values.is_active,
      sort_order: parseSortOrder(values.sort_order),
    }

    const onError = (error: unknown) => {
      const apiError = toApiError(error)

      if (applyServerErrors<ServiceFormValues>(error, form.setError, SERVICE_SERVER_FIELDS)) {
        toast.error('Veuillez corriger les champs signalés.')
        return
      }

      toast.error(apiError.message)
    }

    if (isEdit && service) {
      updateService.mutate(
        { id: service.id, payload },
        {
          onSuccess: (response) => {
            toast.success(response.message)
            onClose()
          },
          onError,
        },
      )
    } else {
      createService.mutate(payload, {
        onSuccess: (response) => {
          toast.success(response.message)
          onClose()
        },
        onError,
      })
    }
  }

  return (
    <AdminFormDialog
      title={isEdit ? 'Modifier le service' : 'Nouveau service'}
      description="Le service apparaît sur la page Services du site public lorsqu'il est actif."
      onClose={onClose}
      onSubmit={form.handleSubmit(onSubmit)}
      isPending={isPending}
      submitLabel={isEdit ? 'Enregistrer les modifications' : 'Créer le service'}
    >
      <Form {...form}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Titre</FormLabel>
                <FormControl>
                  <Input placeholder="Ex. Développement web" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Slug (facultatif)</FormLabel>
                <FormControl>
                  <Input placeholder="genere-automatiquement-si-vide" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder="Présentation du service proposé…"
                  className="resize-y"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="icon"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Icône</FormLabel>
                <div className="flex items-center gap-2">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                    <AppIcon name={field.value} fallback={Handshake} className="size-4" />
                  </span>
                  <Select
                    value={field.value === '' ? NO_ICON : field.value}
                    onValueChange={(value) => field.onChange(value === NO_ICON ? '' : value)}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Aucune icône" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={NO_ICON}>Aucune (icône par défaut)</SelectItem>
                      {AVAILABLE_ICON_NAMES.map((name) => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {iconValue !== '' && !resolvedIcon ? (
                  <FormDescription>
                    Icône inconnue du site public : une icône par défaut sera utilisée.
                  </FormDescription>
                ) : null}
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sort_order"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ordre d&apos;affichage</FormLabel>
                <FormControl>
                  <Input type="number" min={0} max={999999} step={1} inputMode="numeric" {...field} />
                </FormControl>
                <FormDescription>Les nombres les plus petits s&apos;affichent en premier.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="is_active"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between gap-4 rounded-lg border border-border p-3">
              <div className="space-y-0.5">
                <FormLabel className="text-sm font-medium">Service actif</FormLabel>
                <FormDescription className="text-xs">
                  Visible sur la page Services du site public lorsqu&apos;il est activé.
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-label="Service actif"
                />
              </FormControl>
            </FormItem>
          )}
        />
      </Form>
    </AdminFormDialog>
  )
}

/* -------------------------------------------------------------------------- */
/* Modalités de collaboration                                                 */
/* -------------------------------------------------------------------------- */

const TERM_FIELDS = [
  {
    name: 'delays',
    label: 'Délais de réalisation',
    placeholder: 'Ex. Délai indicatif à définir selon le périmètre du projet.',
  },
  {
    name: 'delivery',
    label: 'Livraison',
    placeholder: 'Ex. Mise en ligne, remise des fichiers sources et prise en main.',
  },
  {
    name: 'warranty',
    label: 'Garantie et maintenance',
    placeholder: 'Ex. Corrections incluses après la livraison.',
  },
  {
    name: 'payment',
    label: 'Modalités de paiement',
    placeholder: 'Ex. Acompte à la commande, solde à la livraison.',
  },
] as const

const collaborationSchema = z.object({
  delays: z.string().trim().max(1000, 'Ce champ ne doit pas dépasser 1 000 caractères.'),
  delivery: z.string().trim().max(1000, 'Ce champ ne doit pas dépasser 1 000 caractères.'),
  warranty: z.string().trim().max(1000, 'Ce champ ne doit pas dépasser 1 000 caractères.'),
  payment: z.string().trim().max(1000, 'Ce champ ne doit pas dépasser 1 000 caractères.'),
})

type CollaborationFormValues = z.infer<typeof collaborationSchema>

function toCollaborationFormValues(
  terms: CollaborationTerms | null | undefined,
): CollaborationFormValues {
  return {
    delays: terms?.delays ?? '',
    delivery: terms?.delivery ?? '',
    warranty: terms?.warranty ?? '',
    payment: terms?.payment ?? '',
  }
}

function CollaborationTermsPanel() {
  const { data: settings, isPending, isError, error, refetch } = useAdminSettings()

  if (isPending) {
    return (
      <div aria-busy="true" aria-label="Chargement des modalités de collaboration">
        <Skeleton className="h-96 rounded-xl" />
      </div>
    )
  }

  if (isError || !settings) {
    return (
      <QueryError
        error={error}
        onRetry={() => void refetch()}
        title="Les modalités de collaboration n'ont pas pu être chargées"
      />
    )
  }

  return <CollaborationTermsForm terms={settings.collaboration_terms} />
}

function CollaborationTermsForm({ terms }: { terms: CollaborationTerms }) {
  const updateTerms = useUpdateCollaborationTerms()

  const form = useForm<CollaborationFormValues>({
    resolver: zodResolver(collaborationSchema),
    defaultValues: toCollaborationFormValues(terms),
  })

  const onSubmit = (values: CollaborationFormValues) => {
    const payload: CollaborationTerms = {
      delays: emptyToNull(values.delays),
      delivery: emptyToNull(values.delivery),
      warranty: emptyToNull(values.warranty),
      payment: emptyToNull(values.payment),
    }

    updateTerms.mutate(payload, {
      onSuccess: (response) => {
        toast.success(response.message)
        form.reset(toCollaborationFormValues(response.data.collaboration_terms))
      },
      onError: (mutationError) => {
        const apiError = toApiError(mutationError)

        if (apiError.isValidationError) {
          let handled = false

          for (const termField of TERM_FIELDS) {
            const message =
              apiError.fieldErrors[`collaboration_terms.${termField.name}`]?.[0] ??
              apiError.fieldErrors[termField.name]?.[0]

            if (message) {
              form.setError(termField.name, { type: 'server', message })
              handled = true
            }
          }

          if (handled) {
            toast.error('Veuillez corriger les champs signalés.')
            return
          }
        }

        toast.error(apiError.message)
      },
    })
  }

  return (
    <Card className="shadow-soft">
      <CardHeader className="px-5 sm:px-6">
        <CardTitle>Modalités de collaboration</CardTitle>
        <CardDescription>
          Ces informations sont affichées sur la page Services du site public. Laissez un champ
          vide pour ne rien afficher pour ce point.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-5 sm:px-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {TERM_FIELDS.map((termField) => (
                <FormField
                  key={termField.name}
                  control={form.control}
                  name={termField.name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{termField.label}</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={4}
                          placeholder={termField.placeholder}
                          className="resize-y"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>

            <div className="flex justify-end border-t border-border pt-4">
              <Button type="submit" disabled={updateTerms.isPending}>
                <Save aria-hidden="true" />
                {updateTerms.isPending ? 'Enregistrement…' : 'Enregistrer les modalités'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export function AdminServicesPage() {
  usePageTitle('Services — Administration')

  const { data, isPending, isError, error, refetch } = useAdminServices()
  const updateService = useUpdateAdminService()
  const deleteService = useDeleteAdminService()
  const [editing, setEditing] = useState<AdminService | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [deleting, setDeleting] = useState<AdminService | null>(null)

  const services = data ?? []
  const hasDialog = isCreating || editing !== null

  const closeDialog = () => {
    setIsCreating(false)
    setEditing(null)
  }

  const handleToggleActive = (service: AdminService, isActive: boolean) => {
    updateService.mutate(
      { id: service.id, payload: { ...serviceToPayload(service), is_active: isActive } },
      {
        onSuccess: (response) => toast.success(response.message),
        onError: (mutationError) => toast.error(toApiError(mutationError).message),
      },
    )
  }

  const handleDelete = () => {
    if (!deleting) {
      return
    }

    deleteService.mutate(deleting.id, {
      onSuccess: (response) => {
        toast.success(response.message)
        setDeleting(null)
      },
      onError: (mutationError) => toast.error(toApiError(mutationError).message),
    })
  }

  return (
    <div>
      <AdminPageHeader
        title="Services et modalités"
        description="Décrire les services proposés, gérer leur visibilité et renseigner les conditions de collaboration."
        actions={
          <Button type="button" onClick={() => setIsCreating(true)}>
            <Plus aria-hidden="true" />
            Nouveau service
          </Button>
        }
      />

      <Tabs defaultValue="services" className="gap-5">
        <TabsList className="w-full sm:w-fit">
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="terms">Modalités de collaboration</TabsTrigger>
        </TabsList>

        <TabsContent value="services" className="space-y-4">
          {isError ? (
            <QueryError
              error={error}
              onRetry={() => void refetch()}
              title="Les services n'ont pas pu être chargés"
            />
          ) : null}

          {isPending ? (
            <div className="list-enter space-y-4" aria-busy="true" aria-label="Chargement des services">
              <Skeleton className="h-32 rounded-xl" />
              <Skeleton className="h-32 rounded-xl" />
            </div>
          ) : null}

          {!isPending && !isError && services.length === 0 ? (
            <EmptyState
              icon={Handshake}
              title="Aucun service enregistré"
              description="Ajoutez vos premiers services pour les présenter sur le site public."
              action={
                <Button type="button" onClick={() => setIsCreating(true)}>
                  <Plus aria-hidden="true" />
                  Ajouter un service
                </Button>
              }
            />
          ) : null}

          {!isPending && services.length > 0 ? (
            <Card className="gap-0 overflow-hidden py-0 shadow-soft">
              <CardContent className="p-0">
                <ul className="list-enter divide-y divide-border">
                  {services.map((service) => {
                    const isToggling =
                      updateService.isPending && updateService.variables?.id === service.id

                    return (
                      <li
                        key={service.id}
                        className="flex flex-col gap-3 px-4 py-4 transition-colors duration-200 hover:bg-muted/40 sm:flex-row sm:items-start sm:justify-between sm:px-6"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                            <AppIcon name={service.icon} fallback={Handshake} className="size-4" />
                          </span>
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium">{service.title}</p>
                              {!service.is_active ? (
                                <Badge variant="outline">Masqué</Badge>
                              ) : null}
                            </div>
                            <p className="text-xs text-muted-foreground">/{service.slug}</p>
                            <p className="line-clamp-2 text-xs whitespace-pre-line text-muted-foreground">
                              {service.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 self-end sm:self-start">
                          <div className="mr-2 flex items-center gap-2">
                            <Switch
                              checked={service.is_active}
                              onCheckedChange={(checked) => handleToggleActive(service, checked)}
                              disabled={isToggling}
                              aria-label={`${service.is_active ? 'Désactiver' : 'Activer'} ${service.title}`}
                            />
                            <span className="w-14 text-xs text-muted-foreground">
                              {service.is_active ? 'Actif' : 'Inactif'}
                            </span>
                          </div>
                          <span className="mr-1 hidden text-xs text-muted-foreground sm:inline">
                            Ordre {service.sort_order}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Modifier ${service.title}`}
                            title="Modifier"
                            onClick={() => setEditing(service)}
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Supprimer ${service.title}`}
                            title="Supprimer"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleting(service)}
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </CardContent>
            </Card>
          ) : null}
        </TabsContent>

        <TabsContent value="terms">
          <CollaborationTermsPanel />
        </TabsContent>
      </Tabs>

      {hasDialog ? (
        <ServiceFormDialog
          key={editing?.id ?? 'new'}
          service={editing}
          onClose={closeDialog}
        />
      ) : null}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleting(null)
          }
        }}
        title="Supprimer ce service ?"
        description={
          deleting
            ? `« ${deleting.title} » sera supprimé définitivement et retiré du site public.`
            : ''
        }
        confirmLabel="Supprimer le service"
        isPending={deleteService.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
