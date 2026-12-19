import { zodResolver } from '@hookform/resolvers/zod'
import { BriefcaseBusiness, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { AdminFormDialog } from '@/components/admin/AdminFormDialog'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { AdminPageHeader } from '@/components/shared/AdminPageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { ExperiencePayload } from '@/features/experiences/api'
import {
  useAdminExperiences,
  useCreateAdminExperience,
  useDeleteAdminExperience,
  useUpdateAdminExperience,
} from '@/features/experiences/hooks'
import { usePageTitle } from '@/hooks/use-page-title'
import { toApiError } from '@/lib/errors'
import { formatPeriod } from '@/lib/format'
import { applyServerErrors } from '@/lib/forms'
import { emptyToNull, parseSortOrder, sortOrderSchema } from '@/lib/validation'
import type { Experience } from '@/types/entities'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const experienceSchema = z
  .object({
    position: z
      .string()
      .trim()
      .min(1, "L'intitulé du poste est obligatoire.")
      .max(255, "L'intitulé du poste ne doit pas dépasser 255 caractères."),
    organization: z
      .string()
      .trim()
      .min(1, "L'organisation est obligatoire.")
      .max(255, "L'organisation ne doit pas dépasser 255 caractères."),
    location: z.string().trim().max(255, 'Le lieu ne doit pas dépasser 255 caractères.'),
    contract_type: z
      .string()
      .trim()
      .max(100, 'Le type de contrat ne doit pas dépasser 100 caractères.'),
    description: z
      .string()
      .trim()
      .max(5000, 'La description ne doit pas dépasser 5 000 caractères.'),
    start_date: z
      .string()
      .trim()
      .min(1, 'La date de début est obligatoire.')
      .regex(DATE_PATTERN, 'La date de début est invalide.'),
    end_date: z
      .string()
      .trim()
      .refine((value) => value === '' || DATE_PATTERN.test(value), 'La date de fin est invalide.'),
    is_current: z.boolean(),
    sort_order: sortOrderSchema,
  })
  .superRefine((values, ctx) => {
    if (
      !values.is_current &&
      values.end_date !== '' &&
      values.start_date !== '' &&
      values.end_date < values.start_date
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['end_date'],
        message: 'La date de fin doit être postérieure ou égale à la date de début.',
      })
    }
  })

type ExperienceFormValues = z.infer<typeof experienceSchema>

const SERVER_FIELDS = [
  'position',
  'organization',
  'location',
  'contract_type',
  'description',
  'start_date',
  'end_date',
  'is_current',
  'sort_order',
] as const

function toFormValues(experience: Experience | null): ExperienceFormValues {
  return {
    position: experience?.position ?? '',
    organization: experience?.organization ?? '',
    location: experience?.location ?? '',
    contract_type: experience?.contract_type ?? '',
    description: experience?.description ?? '',
    start_date: experience?.start_date ?? '',
    end_date: experience?.end_date ?? '',
    is_current: experience?.is_current ?? false,
    sort_order: String(experience?.sort_order ?? 0),
  }
}

interface ExperienceFormDialogProps {
  experience: Experience | null
  onClose: () => void
}

function ExperienceFormDialog({ experience, onClose }: ExperienceFormDialogProps) {
  const isEdit = experience !== null
  const createExperience = useCreateAdminExperience()
  const updateExperience = useUpdateAdminExperience()
  const isPending = createExperience.isPending || updateExperience.isPending

  const form = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceSchema),
    defaultValues: toFormValues(experience),
  })

  const isCurrent = useWatch({ control: form.control, name: 'is_current' })

  const onSubmit = (values: ExperienceFormValues) => {
    const payload: ExperiencePayload = {
      position: values.position,
      organization: values.organization,
      location: emptyToNull(values.location),
      contract_type: emptyToNull(values.contract_type),
      description: emptyToNull(values.description),
      start_date: values.start_date,
      end_date: values.is_current ? null : emptyToNull(values.end_date),
      is_current: values.is_current,
      sort_order: parseSortOrder(values.sort_order),
    }

    const onError = (error: unknown) => {
      const apiError = toApiError(error)

      if (applyServerErrors<ExperienceFormValues>(error, form.setError, SERVER_FIELDS)) {
        toast.error('Veuillez corriger les champs signalés.')
        return
      }

      toast.error(apiError.message)
    }

    if (isEdit && experience) {
      updateExperience.mutate(
        { id: experience.id, payload },
        {
          onSuccess: (response) => {
            toast.success(response.message)
            onClose()
          },
          onError,
        },
      )
    } else {
      createExperience.mutate(payload, {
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
      title={isEdit ? "Modifier l'expérience" : 'Nouvelle expérience'}
      description="Poste, organisation et période sont affichés dans le parcours professionnel du site public."
      onClose={onClose}
      onSubmit={form.handleSubmit(onSubmit)}
      isPending={isPending}
      submitLabel={isEdit ? 'Enregistrer les modifications' : "Créer l'expérience"}
    >
      <Form {...form}>
        <FormField
          control={form.control}
          name="position"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Intitulé du poste</FormLabel>
              <FormControl>
                <Input placeholder="Ex. Développeur Full-Stack" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="organization"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Organisation</FormLabel>
                <FormControl>
                  <Input placeholder="Ex. JohnnyGoldSoft" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="contract_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type de contrat (facultatif)</FormLabel>
                <FormControl>
                  <Input placeholder="Ex. CDI, Freelance, Stage…" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lieu (facultatif)</FormLabel>
              <FormControl>
                <Input placeholder="Ex. Port-au-Prince, Haïti" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="start_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date de début</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="end_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date de fin (facultatif)</FormLabel>
                <FormControl>
                  <Input type="date" disabled={isCurrent} {...field} />
                </FormControl>
                {isCurrent ? (
                  <FormDescription>Poste en cours : la date de fin n&apos;est pas requise.</FormDescription>
                ) : null}
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="is_current"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between gap-4 rounded-lg border border-border p-3">
              <div className="space-y-0.5">
                <FormLabel className="text-sm font-medium">Poste en cours</FormLabel>
                <FormDescription className="text-xs">
                  Affiché comme « aujourd&apos;hui » sur le site public.
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-label="Poste en cours"
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description (facultatif)</FormLabel>
              <FormControl>
                <Textarea
                  rows={4}
                  placeholder="Missions, réalisations et technologies utilisées…"
                  className="resize-y"
                  {...field}
                />
              </FormControl>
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
      </Form>
    </AdminFormDialog>
  )
}

export function AdminExperiencesPage() {
  usePageTitle('Expériences — Administration')

  const { data, isPending, isError, error, refetch } = useAdminExperiences()
  const deleteExperience = useDeleteAdminExperience()
  const [editing, setEditing] = useState<Experience | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [deleting, setDeleting] = useState<Experience | null>(null)

  const experiences = data ?? []
  const hasDialog = isCreating || editing !== null

  const closeDialog = () => {
    setIsCreating(false)
    setEditing(null)
  }

  const handleDelete = () => {
    if (!deleting) {
      return
    }

    deleteExperience.mutate(deleting.id, {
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
        title="Expériences"
        description="Renseigner les postes et missions du parcours professionnel, dans l'ordre souhaité."
        actions={
          <Button type="button" onClick={() => setIsCreating(true)}>
            <Plus aria-hidden="true" />
            Nouvelle expérience
          </Button>
        }
      />

      {isError ? (
        <QueryError
          error={error}
          onRetry={() => void refetch()}
          title="Les expériences n'ont pas pu être chargées"
          className="mb-6"
        />
      ) : null}

      {isPending ? (
        <div className="list-enter space-y-4" aria-busy="true" aria-label="Chargement des expériences">
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
        </div>
      ) : null}

      {!isPending && !isError && experiences.length === 0 ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title="Aucune expérience enregistrée"
          description="Ajoutez vos premières expériences pour construire votre parcours professionnel."
          action={
            <Button type="button" onClick={() => setIsCreating(true)}>
              <Plus aria-hidden="true" />
              Ajouter une expérience
            </Button>
          }
        />
      ) : null}

      {!isPending && experiences.length > 0 ? (
        <Card className="gap-0 overflow-hidden py-0 shadow-soft">
          <CardContent className="p-0">
            <ul className="list-enter divide-y divide-border">
              {experiences.map((experience) => {
                const period = formatPeriod(
                  experience.start_date,
                  experience.end_date,
                  experience.is_current,
                )

                return (
                  <li
                    key={experience.id}
                    className="flex flex-col gap-3 px-4 py-4 transition-colors duration-200 hover:bg-muted/40 sm:flex-row sm:items-start sm:justify-between sm:px-6"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <BriefcaseBusiness className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium">{experience.position}</p>
                          {experience.is_current ? (
                            <Badge className="border-success/25 bg-success/10 text-success">
                              En cours
                            </Badge>
                          ) : null}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {[
                            experience.organization,
                            experience.contract_type,
                            experience.location,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        {period ? (
                          <p className="text-xs font-medium text-muted-foreground">{period}</p>
                        ) : null}
                        {experience.description ? (
                          <p className="line-clamp-2 text-xs whitespace-pre-line text-muted-foreground">
                            {experience.description}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-start">
                      <span className="mr-1 text-xs text-muted-foreground">
                        Ordre {experience.sort_order}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Modifier ${experience.position}`}
                        title="Modifier"
                        onClick={() => setEditing(experience)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Supprimer ${experience.position}`}
                        title="Supprimer"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setDeleting(experience)}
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

      {hasDialog ? (
        <ExperienceFormDialog
          key={editing?.id ?? 'new'}
          experience={editing}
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
        title="Supprimer cette expérience ?"
        description={
          deleting
            ? `« ${deleting.position} » chez ${deleting.organization} sera supprimée définitivement du parcours.`
            : ''
        }
        confirmLabel="Supprimer l'expérience"
        isPending={deleteExperience.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
