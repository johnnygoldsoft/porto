import { zodResolver } from '@hookform/resolvers/zod'
import {
  ExternalLink,
  FileCheck2,
  FileText,
  GraduationCap,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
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
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  useAdminEducations,
  useCreateAdminEducation,
  useDeleteAdminEducation,
  useUpdateAdminEducation,
} from '@/features/educations/hooks'
import { usePageTitle } from '@/hooks/use-page-title'
import { toApiError } from '@/lib/errors'
import { formatPeriodDate, isSafeHttpUrl } from '@/lib/format'
import { applyServerErrors } from '@/lib/forms'
import { parseSortOrder, sortOrderSchema } from '@/lib/validation'
import type { Education, EducationType } from '@/types/entities'

const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024
const DOCUMENT_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'webp']

const educationSchema = z.object({
  type: z.enum(['education', 'certification']),
  title: z
    .string()
    .trim()
    .min(1, 'Le titre est obligatoire.')
    .max(255, 'Le titre ne doit pas dépasser 255 caractères.'),
  institution: z
    .string()
    .trim()
    .max(255, "L'établissement ne doit pas dépasser 255 caractères."),
  start_date: z
    .string()
    .trim()
    .max(50, 'La date de début ne doit pas dépasser 50 caractères.'),
  end_date: z.string().trim().max(50, 'La date de fin ne doit pas dépasser 50 caractères.'),
  description: z
    .string()
    .trim()
    .max(5000, 'La description ne doit pas dépasser 5 000 caractères.'),
  sort_order: sortOrderSchema,
})

type EducationFormValues = z.infer<typeof educationSchema>

const SERVER_FIELDS = [
  'type',
  'title',
  'institution',
  'start_date',
  'end_date',
  'description',
  'sort_order',
] as const

function toFormValues(education: Education | null): EducationFormValues {
  return {
    type: education?.type ?? 'education',
    title: education?.title ?? '',
    institution: education?.institution ?? '',
    start_date: education?.start_date ?? '',
    end_date: education?.end_date ?? '',
    description: education?.description ?? '',
    sort_order: String(education?.sort_order ?? 0),
  }
}

const TYPE_LABELS: Record<EducationType, string> = {
  education: 'Formation',
  certification: 'Certification',
}

function documentExtension(file: File): string {
  const parts = file.name.toLowerCase().split('.')
  return parts.length > 1 ? (parts[parts.length - 1] ?? '') : ''
}

interface EducationFormDialogProps {
  education: Education | null
  onClose: () => void
}

function EducationFormDialog({ education, onClose }: EducationFormDialogProps) {
  const isEdit = education !== null
  const createEducation = useCreateAdminEducation()
  const updateEducation = useUpdateAdminEducation()
  const isPending = createEducation.isPending || updateEducation.isPending

  const form = useForm<EducationFormValues>({
    resolver: zodResolver(educationSchema),
    defaultValues: toFormValues(education),
  })

  const [documentFile, setDocumentFile] = useState<File | null>(null)
  const [documentInputKey, setDocumentInputKey] = useState(0)
  const [removeDocument, setRemoveDocument] = useState(false)
  const [documentError, setDocumentError] = useState<string | null>(null)

  const handleDocumentChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setDocumentError(null)

    if (!file) {
      setDocumentFile(null)
      return
    }

    if (!DOCUMENT_EXTENSIONS.includes(documentExtension(file))) {
      setDocumentError('Formats acceptés : PDF, JPG, PNG ou WebP.')
      event.target.value = ''
      setDocumentFile(null)
      return
    }

    if (file.size > MAX_DOCUMENT_SIZE) {
      setDocumentError('Le justificatif ne doit pas dépasser 5 Mo.')
      event.target.value = ''
      setDocumentFile(null)
      return
    }

    setDocumentFile(file)
    setRemoveDocument(false)
  }

  const handleRemoveDocument = () => {
    setRemoveDocument(true)
    setDocumentFile(null)
    setDocumentError(null)
    setDocumentInputKey((key) => key + 1)
  }

  const onSubmit = (values: EducationFormValues) => {
    setDocumentError(null)

    const formData = new FormData()

    if (isEdit) {
      formData.append('_method', 'put')
    }

    formData.append('type', values.type)
    formData.append('title', values.title)
    formData.append('institution', values.institution)
    formData.append('start_date', values.start_date)
    formData.append('end_date', values.end_date)
    formData.append('description', values.description)
    formData.append('sort_order', String(parseSortOrder(values.sort_order)))

    if (documentFile) {
      formData.append('document', documentFile)
    } else if (isEdit && removeDocument) {
      formData.append('remove_document', '1')
    }

    const onError = (error: unknown) => {
      const apiError = toApiError(error)

      if (applyServerErrors<EducationFormValues>(error, form.setError, SERVER_FIELDS)) {
        toast.error('Veuillez corriger les champs signalés.')
        return
      }

      const documentMessage = apiError.fieldErrors.document?.[0]
      if (documentMessage) {
        setDocumentError(documentMessage)
        return
      }

      toast.error(apiError.message)
    }

    if (isEdit && education) {
      updateEducation.mutate(
        { id: education.id, formData },
        {
          onSuccess: (response) => {
            toast.success(response.message)
            onClose()
          },
          onError,
        },
      )
    } else {
      createEducation.mutate(formData, {
        onSuccess: (response) => {
          toast.success(response.message)
          onClose()
        },
        onError,
      })
    }
  }

  const existingDocumentUrl =
    education?.document_url && !removeDocument ? education.document_url : null

  return (
    <AdminFormDialog
      title={isEdit ? 'Modifier la formation / certification' : 'Nouvelle formation / certification'}
      description="Renseignez le diplôme, la formation ou la certification. Un justificatif (PDF ou image) peut y être joint."
      onClose={onClose}
      onSubmit={form.handleSubmit(onSubmit)}
      isPending={isPending}
      submitLabel={isEdit ? 'Enregistrer les modifications' : 'Créer l’entrée'}
    >
      <Form {...form}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choisir un type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="education">Formation</SelectItem>
                    <SelectItem value="certification">Certification</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="institution"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Établissement (facultatif)</FormLabel>
                <FormControl>
                  <Input placeholder="Ex. Université, organisme…" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Titre</FormLabel>
              <FormControl>
                <Input placeholder="Ex. Licence en informatique" {...field} />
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
                <FormLabel>Début (facultatif)</FormLabel>
                <FormControl>
                  <Input placeholder="Ex. 2020 ou sept. 2020" {...field} />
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
                <FormLabel>Fin (facultatif)</FormLabel>
                <FormControl>
                  <Input placeholder="Ex. 2023 ou juin 2023" {...field} />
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
              <FormLabel>Description (facultatif)</FormLabel>
              <FormControl>
                <Textarea
                  rows={4}
                  placeholder="Contenu de la formation, compétences acquises…"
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

        <div className="space-y-3 rounded-lg border border-border p-4">
          <div className="space-y-1.5">
            <Label htmlFor="education-document">Justificatif (facultatif)</Label>
            <Input
              key={documentInputKey}
              id="education-document"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
              onChange={handleDocumentChange}
              aria-invalid={documentError ? true : undefined}
            />
            <p className="text-xs text-muted-foreground">
              PDF, JPG, PNG ou WebP — 5 Mo maximum.
            </p>
            {documentError ? (
              <p role="alert" className="text-sm text-destructive">
                {documentError}
              </p>
            ) : null}
          </div>

          {documentFile ? (
            <p className="text-xs text-muted-foreground">
              Fichier sélectionné : <span className="font-medium text-foreground">{documentFile.name}</span>
            </p>
          ) : null}

          {existingDocumentUrl && isSafeHttpUrl(existingDocumentUrl) ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild type="button" variant="outline" size="sm">
                <a href={existingDocumentUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink aria-hidden="true" />
                  Voir le justificatif actuel
                </a>
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={handleRemoveDocument}>
                <Trash2 aria-hidden="true" />
                Retirer le justificatif
              </Button>
            </div>
          ) : null}

          {removeDocument && education?.document_url ? (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Le justificatif sera supprimé à l&apos;enregistrement.</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRemoveDocument(false)}
              >
                Annuler la suppression
              </Button>
            </div>
          ) : null}
        </div>
      </Form>
    </AdminFormDialog>
  )
}

type TypeFilter = 'all' | EducationType

function normalizeFileName(url: string): string {
  try {
    const pathname = new URL(url).pathname
    const segment = pathname.split('/').pop()
    return segment ? decodeURIComponent(segment) : 'Justificatif'
  } catch {
    return 'Justificatif'
  }
}

export function AdminEducationsPage() {
  usePageTitle('Formations et certifications — Administration')

  const { data, isPending, isError, error, refetch } = useAdminEducations()
  const deleteEducation = useDeleteAdminEducation()
  const [editing, setEditing] = useState<Education | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [deleting, setDeleting] = useState<Education | null>(null)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')

  const educations = data ?? []
  const filtered = educations.filter(
    (education) => typeFilter === 'all' || education.type === typeFilter,
  )
  const hasDialog = isCreating || editing !== null

  const closeDialog = () => {
    setIsCreating(false)
    setEditing(null)
  }

  const handleDelete = () => {
    if (!deleting) {
      return
    }

    deleteEducation.mutate(deleting.id, {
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
        title="Formations et certifications"
        description="Gérer les diplômes, formations et certifications, avec leur justificatif éventuel."
        actions={
          <Button type="button" onClick={() => setIsCreating(true)}>
            <Plus aria-hidden="true" />
            Nouvelle entrée
          </Button>
        }
      />

      {isError ? (
        <QueryError
          error={error}
          onRetry={() => void refetch()}
          title="Les formations et certifications n'ont pas pu être chargées"
          className="mb-6"
        />
      ) : null}

      {isPending ? (
        <div className="list-enter space-y-4" aria-busy="true" aria-label="Chargement des formations">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      ) : null}

      {!isPending && !isError && educations.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Aucune formation ni certification"
          description="Ajoutez vos diplômes, formations et certifications pour les afficher sur le site public."
          action={
            <Button type="button" onClick={() => setIsCreating(true)}>
              <Plus aria-hidden="true" />
              Ajouter une entrée
            </Button>
          }
        />
      ) : null}

      {!isPending && !isError && educations.length > 0 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-full sm:w-56">
              <Select
                value={typeFilter}
                onValueChange={(value) => setTypeFilter(value as TypeFilter)}
              >
                <SelectTrigger className="w-full" aria-label="Filtrer par type">
                  <SelectValue placeholder="Tous les types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  <SelectItem value="education">Formations</SelectItem>
                  <SelectItem value="certification">Certifications</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-sm text-muted-foreground">
              {filtered.length} entrée{filtered.length > 1 ? 's' : ''}
              {typeFilter !== 'all' ? ` sur ${educations.length}` : ''}
            </p>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="Aucune entrée pour ce type"
              description="Modifiez le filtre pour afficher les autres formations et certifications."
            />
          ) : (
            <Card className="gap-0 overflow-hidden py-0 shadow-soft">
              <CardContent className="p-0">
                <ul className="list-enter divide-y divide-border">
                  {filtered.map((education) => {
                    const startLabel = formatPeriodDate(education.start_date)
                    const endLabel = formatPeriodDate(education.end_date)
                    const period = [startLabel, endLabel].filter(Boolean).join(' — ')

                    return (
                      <li
                        key={education.id}
                        className="flex flex-col gap-3 px-4 py-4 transition-colors duration-200 hover:bg-muted/40 sm:flex-row sm:items-start sm:justify-between sm:px-6"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                            {education.type === 'certification' ? (
                              <FileCheck2 className="size-4" aria-hidden="true" />
                            ) : (
                              <GraduationCap className="size-4" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium">{education.title}</p>
                              <Badge variant="secondary">{TYPE_LABELS[education.type]}</Badge>
                            </div>
                            {education.institution || period ? (
                              <p className="text-xs text-muted-foreground">
                                {[education.institution, period].filter(Boolean).join(' · ')}
                              </p>
                            ) : null}
                            {education.description ? (
                              <p className="line-clamp-2 text-xs whitespace-pre-line text-muted-foreground">
                                {education.description}
                              </p>
                            ) : null}
                            {education.document_url && isSafeHttpUrl(education.document_url) ? (
                              <a
                                href={education.document_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
                              >
                                <FileText className="size-3.5" aria-hidden="true" />
                                {normalizeFileName(education.document_url)}
                                <ExternalLink className="size-3" aria-hidden="true" />
                              </a>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-start">
                          <span className="mr-1 text-xs text-muted-foreground">
                            Ordre {education.sort_order}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Modifier ${education.title}`}
                            title="Modifier"
                            onClick={() => setEditing(education)}
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Supprimer ${education.title}`}
                            title="Supprimer"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleting(education)}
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
          )}
        </div>
      ) : null}

      {hasDialog ? (
        <EducationFormDialog
          key={editing?.id ?? 'new'}
          education={editing}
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
        title="Supprimer cette entrée ?"
        description={
          deleting
            ? `« ${deleting.title} » sera supprimée définitivement, ainsi que son justificatif éventuel.`
            : ''
        }
        confirmLabel="Supprimer l'entrée"
        isPending={deleteEducation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
