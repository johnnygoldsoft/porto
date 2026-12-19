import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Plus, Trash2, Wrench } from 'lucide-react'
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
import {
  useAdminSkills,
  useCreateAdminSkill,
  useDeleteAdminSkill,
  useUpdateAdminSkill,
} from '@/features/skills/hooks'
import type { SkillPayload } from '@/features/skills/api'
import { usePageTitle } from '@/hooks/use-page-title'
import { toApiError } from '@/lib/errors'
import { applyServerErrors } from '@/lib/forms'
import { AVAILABLE_ICON_NAMES, resolveIcon } from '@/lib/icons'
import { getCategoryIcon, groupSkillsByCategory, SKILL_CATEGORY_ORDER } from '@/lib/skills'
import { parseSortOrder, sortOrderSchema } from '@/lib/validation'
import type { AdminSkill } from '@/types/entities'

const NO_ICON = 'none'

const skillSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Le nom est obligatoire.')
    .max(255, 'Le nom ne doit pas dépasser 255 caractères.'),
  category: z
    .string()
    .trim()
    .min(1, 'La catégorie est obligatoire.')
    .max(100, 'La catégorie ne doit pas dépasser 100 caractères.'),
  icon: z.string().trim().max(100, "Le nom d'icône ne doit pas dépasser 100 caractères."),
  proficiency: z
    .string()
    .trim()
    .max(50, 'Le niveau ne doit pas dépasser 50 caractères.'),
  sort_order: sortOrderSchema,
  is_active: z.boolean(),
})

type SkillFormValues = z.infer<typeof skillSchema>

const SERVER_FIELDS = ['name', 'category', 'icon', 'proficiency', 'sort_order', 'is_active'] as const

function toFormValues(skill: AdminSkill | null): SkillFormValues {
  return {
    name: skill?.name ?? '',
    category: skill?.category ?? '',
    icon: skill?.icon ?? '',
    proficiency: skill?.proficiency ?? '',
    sort_order: String(skill?.sort_order ?? 0),
    is_active: skill?.is_active ?? true,
  }
}

function skillToPayload(skill: AdminSkill): SkillPayload {
  return {
    name: skill.name,
    category: skill.category,
    icon: skill.icon,
    proficiency: skill.proficiency,
    is_active: skill.is_active,
    sort_order: skill.sort_order,
  }
}

interface SkillFormDialogProps {
  skill: AdminSkill | null
  categories: string[]
  onClose: () => void
}

function SkillFormDialog({ skill, categories, onClose }: SkillFormDialogProps) {
  const isEdit = skill !== null
  const createSkill = useCreateAdminSkill()
  const updateSkill = useUpdateAdminSkill()
  const isPending = createSkill.isPending || updateSkill.isPending

  const form = useForm<SkillFormValues>({
    resolver: zodResolver(skillSchema),
    defaultValues: toFormValues(skill),
  })

  const iconValue = useWatch({ control: form.control, name: 'icon' })
  const resolvedIcon = resolveIcon(iconValue)

  const onSubmit = (values: SkillFormValues) => {
    const payload: SkillPayload = {
      name: values.name,
      category: values.category,
      icon: values.icon === '' ? null : values.icon,
      proficiency: values.proficiency === '' ? null : values.proficiency,
      is_active: values.is_active,
      sort_order: parseSortOrder(values.sort_order),
    }

    const onError = (error: unknown) => {
      const apiError = toApiError(error)

      if (applyServerErrors<SkillFormValues>(error, form.setError, SERVER_FIELDS)) {
        toast.error('Veuillez corriger les champs signalés.')
        return
      }

      toast.error(apiError.message)
    }

    if (isEdit && skill) {
      updateSkill.mutate(
        { id: skill.id, payload },
        {
          onSuccess: (response) => {
            toast.success(response.message)
            onClose()
          },
          onError,
        },
      )
    } else {
      createSkill.mutate(payload, {
        onSuccess: (response) => {
          toast.success(response.message)
          onClose()
        },
        onError,
      })
    }
  }

  const categoryOptions = [
    ...SKILL_CATEGORY_ORDER,
    ...categories.filter(
      (category) => !(SKILL_CATEGORY_ORDER as readonly string[]).includes(category),
    ),
  ]

  return (
    <AdminFormDialog
      title={isEdit ? 'Modifier la compétence' : 'Nouvelle compétence'}
      description="Le nom, la catégorie et l'ordre d'affichage déterminent la présentation sur le site public."
      onClose={onClose}
      onSubmit={form.handleSubmit(onSubmit)}
      isPending={isPending}
      submitLabel={isEdit ? 'Enregistrer les modifications' : 'Créer la compétence'}
    >
      <Form {...form}>
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom</FormLabel>
              <FormControl>
                <Input placeholder="Ex. Laravel" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Catégorie</FormLabel>
              <FormControl>
                <Input list="skill-category-suggestions" placeholder="Ex. Backend" {...field} />
              </FormControl>
              <datalist id="skill-category-suggestions">
                {categoryOptions.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
              <FormDescription>
                Les compétences sont regroupées par catégorie sur le site public.
              </FormDescription>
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
                    <AppIcon
                      name={field.value}
                      fallback={getCategoryIcon(form.getValues('category'))}
                      className="size-4"
                    />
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
            name="proficiency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Niveau (facultatif)</FormLabel>
                <FormControl>
                  <Input placeholder="Ex. Avancé, 90 %…" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

          <FormField
            control={form.control}
            name="is_active"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between gap-4 self-start rounded-lg border border-border p-3 sm:mt-7">
                <div className="space-y-0.5">
                  <FormLabel className="text-sm font-medium">Compétence active</FormLabel>
                  <FormDescription className="text-xs">
                    Visible sur le site public lorsqu&apos;elle est activée.
                  </FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-label="Compétence active"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </Form>
    </AdminFormDialog>
  )
}

export function AdminSkillsPage() {
  usePageTitle('Compétences — Administration')

  const { data, isPending, isError, error, refetch } = useAdminSkills()
  const updateSkill = useUpdateAdminSkill()
  const deleteSkill = useDeleteAdminSkill()
  const [editing, setEditing] = useState<AdminSkill | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [deleting, setDeleting] = useState<AdminSkill | null>(null)

  const skills = data ?? []
  const groups = groupSkillsByCategory(skills)
  const categories = [...new Set(skills.map((skill) => skill.category))]
  const hasDialog = isCreating || editing !== null

  const handleToggleActive = (skill: AdminSkill, isActive: boolean) => {
    updateSkill.mutate(
      { id: skill.id, payload: { ...skillToPayload(skill), is_active: isActive } },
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

    deleteSkill.mutate(deleting.id, {
      onSuccess: (response) => {
        toast.success(response.message)
        setDeleting(null)
      },
      onError: (mutationError) => toast.error(toApiError(mutationError).message),
    })
  }

  const closeDialog = () => {
    setIsCreating(false)
    setEditing(null)
  }

  return (
    <div>
      <AdminPageHeader
        title="Compétences"
        description="Gérer les compétences, leurs catégories et leur ordre d'affichage. Les compétences inactives restent masquées sur le site public."
        actions={
          <Button type="button" onClick={() => setIsCreating(true)}>
            <Plus aria-hidden="true" />
            Nouvelle compétence
          </Button>
        }
      />

      {isError ? (
        <QueryError
          error={error}
          onRetry={() => void refetch()}
          title="Les compétences n'ont pas pu être chargées"
          className="mb-6"
        />
      ) : null}

      {isPending ? (
        <div className="list-enter space-y-4" aria-busy="true" aria-label="Chargement des compétences">
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      ) : null}

      {!isPending && !isError && skills.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="Aucune compétence enregistrée"
          description="Ajoutez vos premières compétences pour les afficher sur le site public."
          action={
            <Button type="button" onClick={() => setIsCreating(true)}>
              <Plus aria-hidden="true" />
              Ajouter une compétence
            </Button>
          }
        />
      ) : null}

      {!isPending && skills.length > 0 ? (
        <div className="space-y-6">
          {groups.map((group) => {
            const CategoryIcon = getCategoryIcon(group.category)
            return (
              <Card key={group.category} className="gap-0 overflow-hidden py-0 shadow-soft">
                <CardHeader className="flex flex-row items-center gap-3 border-b border-border px-5 py-4 sm:px-6">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <CategoryIcon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-base">{group.category}</CardTitle>
                    <CardDescription className="text-xs">
                      {group.skills.length} compétence{group.skills.length > 1 ? 's' : ''}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <ul className="list-enter divide-y divide-border">
                    {group.skills.map((skill) => {
                      const isToggling =
                        updateSkill.isPending && updateSkill.variables?.id === skill.id

                      return (
                        <li
                          key={skill.id}
                          className="flex flex-col gap-3 px-4 py-3 transition-colors duration-200 hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                              <AppIcon
                                name={skill.icon}
                                fallback={CategoryIcon}
                                className="size-4"
                              />
                            </span>
                            <div className="min-w-0 space-y-0.5">
                              <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                                <span>{skill.name}</span>
                                {!skill.is_active ? (
                                  <Badge variant="outline">Masquée</Badge>
                                ) : null}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {skill.proficiency ? `${skill.proficiency} · ` : ''}
                                Ordre {skill.sort_order}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 self-end sm:self-auto">
                            <div className="mr-2 flex items-center gap-2">
                              <Switch
                                checked={skill.is_active}
                                onCheckedChange={(checked) =>
                                  handleToggleActive(skill, checked)
                                }
                                disabled={isToggling}
                                aria-label={`${skill.is_active ? 'Désactiver' : 'Activer'} ${skill.name}`}
                              />
                              <span className="w-14 text-xs text-muted-foreground">
                                {skill.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Modifier ${skill.name}`}
                              title="Modifier"
                              onClick={() => setEditing(skill)}
                            >
                              <Pencil aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Supprimer ${skill.name}`}
                              title="Supprimer"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setDeleting(skill)}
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
            )
          })}
        </div>
      ) : null}

      {hasDialog ? (
        <SkillFormDialog
          key={editing?.id ?? 'new'}
          skill={editing}
          categories={categories}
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
        title="Supprimer cette compétence ?"
        description={
          deleting
            ? `« ${deleting.name} » sera supprimée définitivement et retirée du site public.`
            : ''
        }
        confirmLabel="Supprimer la compétence"
        isPending={deleteSkill.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
