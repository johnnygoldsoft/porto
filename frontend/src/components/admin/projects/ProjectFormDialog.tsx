import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, Loader2, Plus, Save, Trash2, X } from 'lucide-react'
import { useEffect, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { ProjectPreviewDialog } from '@/components/admin/projects/ProjectPreviewDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import {
  useAdminTechnologies,
  useCreateAdminProject,
  useDeleteAdminProjectImage,
  useUpdateAdminProject,
  useUploadAdminProjectImage,
} from '@/features/projects/hooks'
import type { ProjectPreviewData } from '@/features/projects/preview'
import { toApiError } from '@/lib/errors'
import type { AdminProject, ProjectImage } from '@/types/entities'

const MAX_IMAGE_SIZE = 4 * 1024 * 1024
const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']

function optionalUrlSchema(label: string) {
  return z
    .string()
    .trim()
    .max(255, `${label} ne doit pas dépasser 255 caractères.`)
    .refine(
      (value) => value === '' || z.string().url().safeParse(value).success,
      `${label} doit être une URL valide (http:// ou https://).`,
    )
}

const sortOrderSchema = z
  .string()
  .trim()
  .regex(/^\d*$/, "L'ordre d'affichage doit être un nombre entier positif.")
  .refine(
    (value) => value === '' || (Number(value) >= 0 && Number(value) <= 999999),
    "L'ordre d'affichage doit être compris entre 0 et 999 999.",
  )

/** Règles alignées sur `ProjectRequest` côté API. */
const projectSchema = z.object({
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
  excerpt: z
    .string()
    .trim()
    .min(1, 'Le résumé est obligatoire.')
    .max(1000, 'Le résumé ne doit pas dépasser 1 000 caractères.'),
  description: z
    .string()
    .trim()
    .min(1, 'La description est obligatoire.')
    .max(50000, 'La description ne doit pas dépasser 50 000 caractères.'),
  category: z.string().trim().max(100, 'La catégorie ne doit pas dépasser 100 caractères.'),
  project_date: z
    .string()
    .trim()
    .max(100, 'La date ou période ne doit pas dépasser 100 caractères.'),
  demo_url: optionalUrlSchema("L'URL de démonstration"),
  repository_url: optionalUrlSchema("L'URL du dépôt"),
  meta_title: z
    .string()
    .trim()
    .max(255, 'Le titre SEO ne doit pas dépasser 255 caractères.'),
  meta_description: z
    .string()
    .trim()
    .max(1000, 'La description SEO ne doit pas dépasser 1 000 caractères.'),
  sort_order: sortOrderSchema,
  is_published: z.boolean(),
  is_featured: z.boolean(),
})

type ProjectFormValues = z.infer<typeof projectSchema>

function toFormValues(project: AdminProject | null): ProjectFormValues {
  return {
    title: project?.title ?? '',
    slug: project?.slug ?? '',
    excerpt: project?.excerpt ?? '',
    description: project?.description ?? '',
    category: project?.category ?? '',
    project_date: project?.project_date ?? '',
    demo_url: project?.demo_url ?? '',
    repository_url: project?.repository_url ?? '',
    meta_title: project?.meta_title ?? '',
    meta_description: project?.meta_description ?? '',
    sort_order: String(project?.sort_order ?? 0),
    is_published: project?.is_published ?? false,
    is_featured: project?.is_featured ?? false,
  }
}

const SERVER_FIELDS: Array<keyof ProjectFormValues> = [
  'title',
  'slug',
  'excerpt',
  'description',
  'category',
  'project_date',
  'demo_url',
  'repository_url',
  'meta_title',
  'meta_description',
  'sort_order',
]

interface ProjectFormDialogProps {
  /** Projet à modifier, ou `null` pour une création. */
  project: AdminProject | null
  onClose: () => void
}

/**
 * Dialogue de création / modification d'un projet : informations, technologies,
 * couverture, SEO, aperçu avant publication et galerie (en modification).
 */
export function ProjectFormDialog({ project, onClose }: ProjectFormDialogProps) {
  const isEdit = project !== null
  const createProject = useCreateAdminProject()
  const updateProject = useUpdateAdminProject()
  const uploadImage = useUploadAdminProjectImage()
  const deleteImage = useDeleteAdminProjectImage()
  const technologiesQuery = useAdminTechnologies()

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: toFormValues(project),
  })

  const [technologies, setTechnologies] = useState<string[]>(
    () => project?.technologies.map((technology) => technology.name) ?? [],
  )
  const [techInput, setTechInput] = useState('')

  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [coverInputKey, setCoverInputKey] = useState(0)
  const [removeCover, setRemoveCover] = useState(false)
  const [coverError, setCoverError] = useState<string | null>(null)

  const [previewData, setPreviewData] = useState<ProjectPreviewData | null>(null)

  const [galleryFile, setGalleryFile] = useState<File | null>(null)
  const [galleryAlt, setGalleryAlt] = useState('')
  const [gallerySort, setGallerySort] = useState('0')
  const [galleryInputKey, setGalleryInputKey] = useState(0)
  const [galleryError, setGalleryError] = useState<string | null>(null)
  const [imageToDelete, setImageToDelete] = useState<ProjectImage | null>(null)

  const isPending = createProject.isPending || updateProject.isPending

  useEffect(() => {
    return () => {
      if (coverPreview) {
        URL.revokeObjectURL(coverPreview)
      }
    }
  }, [coverPreview])

  const addTechnology = (raw: string) => {
    const value = raw.trim()

    if (value === '') {
      return
    }

    if (value.length > 100) {
      toast.error('Une technologie ne doit pas dépasser 100 caractères.')
      return
    }

    if (technologies.length >= 50) {
      toast.error('Un projet ne peut pas référencer plus de 50 technologies.')
      return
    }

    if (technologies.some((technology) => technology.toLowerCase() === value.toLowerCase())) {
      setTechInput('')
      return
    }

    setTechnologies((previous) => [...previous, value])
    setTechInput('')
  }

  const handleTechKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addTechnology(techInput)
    }
  }

  const handleCoverChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setCoverError(null)

    if (!file) {
      setCoverFile(null)
      setCoverPreview(null)
      return
    }

    if (!IMAGE_MIME_TYPES.includes(file.type)) {
      setCoverError('Formats acceptés : JPG, PNG ou WebP.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setCoverError("L'image ne doit pas dépasser 4 Mo.")
      event.target.value = ''
      return
    }

    setCoverFile(file)
    setRemoveCover(false)
    setCoverPreview(URL.createObjectURL(file))
  }

  const handleRemoveCover = () => {
    setRemoveCover(true)
    setCoverFile(null)
    setCoverPreview(null)
    setCoverError(null)
    setCoverInputKey((key) => key + 1)
  }

  const cancelRemoveCover = () => {
    setRemoveCover(false)
  }

  const handleGalleryFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setGalleryError(null)

    if (!file) {
      setGalleryFile(null)
      return
    }

    if (!IMAGE_MIME_TYPES.includes(file.type)) {
      setGalleryError('Formats acceptés : JPG, PNG ou WebP.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setGalleryError("L'image ne doit pas dépasser 4 Mo.")
      event.target.value = ''
      return
    }

    setGalleryFile(file)
  }

  const handleUploadImage = () => {
    if (!project) {
      return
    }

    if (!galleryFile) {
      setGalleryError('Choisissez une image à ajouter à la galerie.')
      return
    }

    const formData = new FormData()
    formData.append('image', galleryFile)
    formData.append('alt_text', galleryAlt.trim())
    formData.append('sort_order', gallerySort.trim() === '' ? '0' : gallerySort.trim())
    setGalleryError(null)

    uploadImage.mutate(
      { projectId: project.id, formData },
      {
        onSuccess: (response) => {
          toast.success(response.message)
          setGalleryFile(null)
          setGalleryAlt('')
          setGallerySort('0')
          setGalleryInputKey((key) => key + 1)
        },
        onError: (error) => {
          const apiError = toApiError(error)

          if (apiError.isValidationError) {
            const message =
              apiError.fieldErrors.image?.[0] ??
              apiError.fieldErrors.alt_text?.[0] ??
              apiError.fieldErrors.sort_order?.[0] ??
              apiError.firstError()

            if (message) {
              setGalleryError(message)
              return
            }
          }

          toast.error(apiError.message)
        },
      },
    )
  }

  const handleDeleteImage = () => {
    if (!project || !imageToDelete) {
      return
    }

    deleteImage.mutate(
      { projectId: project.id, imageId: imageToDelete.id },
      {
        onSuccess: (response) => {
          toast.success(response.message)
          setImageToDelete(null)
        },
        onError: (error) => {
          toast.error(toApiError(error).message)
        },
      },
    )
  }

  const openPreview = () => {
    const values = form.getValues()
    const coverUrl = coverPreview ?? (!removeCover ? (project?.cover_image_url ?? null) : null)

    setPreviewData({
      title: values.title.trim(),
      slug: values.slug.trim() || project?.slug || null,
      category: values.category.trim() || null,
      excerpt: values.excerpt.trim(),
      description: values.description,
      coverUrl,
      technologies,
      projectDate: values.project_date.trim() || null,
      isFeatured: values.is_featured,
      isPublished: values.is_published,
      demoUrl: values.demo_url.trim() || null,
      repositoryUrl: values.repository_url.trim() || null,
      metaTitle: values.meta_title.trim() || null,
      metaDescription: values.meta_description.trim() || null,
    })
  }

  const onSubmit = (values: ProjectFormValues) => {
    setCoverError(null)

    const formData = new FormData()

    if (isEdit) {
      formData.append('_method', 'put')
    }

    formData.append('title', values.title)
    formData.append('slug', values.slug)
    formData.append('excerpt', values.excerpt)
    formData.append('description', values.description)
    formData.append('category', values.category)
    formData.append('project_date', values.project_date)
    formData.append('demo_url', values.demo_url)
    formData.append('repository_url', values.repository_url)
    formData.append('meta_title', values.meta_title)
    formData.append('meta_description', values.meta_description)
    formData.append('sort_order', values.sort_order === '' ? '0' : values.sort_order)
    formData.append('is_published', values.is_published ? '1' : '0')
    formData.append('is_featured', values.is_featured ? '1' : '0')
    // Marqueur explicite : permet de vider la liste des technologies en multipart.
    formData.append('technologies_present', '1')
    technologies.forEach((technology, index) => {
      formData.append(`technologies[${index}]`, technology)
    })

    if (coverFile) {
      formData.append('cover', coverFile)
    } else if (isEdit && removeCover) {
      formData.append('remove_cover', '1')
    }

    const onError = (error: unknown) => {
      const apiError = toApiError(error)

      if (apiError.isValidationError) {
        let handled = false

        for (const field of SERVER_FIELDS) {
          const message = apiError.fieldErrors[field]?.[0]

          if (message) {
            form.setError(field, { type: 'server', message })
            handled = true
          }
        }

        const coverMessage = apiError.fieldErrors.cover?.[0]
        if (coverMessage) {
          setCoverError(coverMessage)
          handled = true
        }

        const technologyMessage = Object.entries(apiError.fieldErrors).find(
          ([key]) => key === 'technologies' || key.startsWith('technologies.'),
        )?.[1]?.[0]

        if (technologyMessage) {
          toast.error(technologyMessage)
          handled = true
        }

        if (handled) {
          toast.error('Veuillez corriger les champs signalés.')
          return
        }
      }

      toast.error(apiError.message)
    }

    if (isEdit && project) {
      updateProject.mutate(
        { id: project.id, formData },
        {
          onSuccess: (response) => {
            toast.success(response.message)
            onClose()
          },
          onError,
        },
      )
    } else {
      createProject.mutate(formData, {
        onSuccess: (response) => {
          toast.success(response.message)
          onClose()
        },
        onError,
      })
    }
  }

  const suggestions = (technologiesQuery.data ?? [])
    .filter(
      (technology) =>
        !technologies.some((existing) => existing.toLowerCase() === technology.name.toLowerCase()),
    )
    .filter((technology) =>
      technology.name.toLowerCase().includes(techInput.trim().toLowerCase()),
    )
    .slice(0, 8)

  const currentCoverUrl = !removeCover && !coverFile ? (project?.cover_image_url ?? null) : null
  const shownCoverUrl = coverPreview ?? currentCoverUrl
  const gallery = project?.gallery ?? []

  return (
    <>
      <Dialog
        open
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !isPending) {
            onClose()
          }
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{isEdit ? 'Modifier le projet' : 'Nouveau projet'}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? 'Mettez à jour les informations du projet, ses médias et ses métadonnées.'
                : 'Renseignez les informations du projet. Vous pourrez ajouter des images à la galerie après sa création.'}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
              <section className="space-y-4">
                <h3 className="text-base font-semibold">Informations générales</h3>

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Titre</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex. Application de gestion de stock" {...field} />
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
                      <FormLabel>Slug</FormLabel>
                      <FormControl>
                        <Input placeholder="genere-automatiquement-si-vide" {...field} />
                      </FormControl>
                      <FormDescription>
                        Laisser vide pour générer automatiquement le slug à partir du titre. En
                        modification, le slug existant est conservé s&apos;il est laissé vide.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Catégorie</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex. Application mobile" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="project_date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date ou période</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex. 2025 ou 2024-2025" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="excerpt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Résumé</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="Courte présentation affichée sur les cartes du portfolio."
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
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description détaillée</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={10}
                          placeholder="Contexte, fonctionnalités, défis techniques…"
                          className="min-h-48 resize-y"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Texte brut ou Markdown léger : titres avec ## ou ###, listes avec « - ».
                        Le HTML n&apos;est pas interprété.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="demo_url"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>URL de démonstration</FormLabel>
                        <FormControl>
                          <Input type="url" placeholder="https://…" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="repository_url"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>URL du dépôt</FormLabel>
                        <FormControl>
                          <Input type="url" placeholder="https://github.com/…" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              <Separator />

              <section className="space-y-4">
                <h3 className="text-base font-semibold">Technologies</h3>

                <div className="space-y-2">
                  <Label htmlFor="project-technologies">Technologies utilisées</Label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      id="project-technologies"
                      value={techInput}
                      onChange={(event) => setTechInput(event.target.value)}
                      onKeyDown={handleTechKeyDown}
                      placeholder="Ex. Laravel, React, Flutter… (Entrée pour ajouter)"
                      maxLength={100}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => addTechnology(techInput)}
                      className="shrink-0"
                    >
                      <Plus aria-hidden="true" />
                      Ajouter
                    </Button>
                  </div>

                  {technologies.length > 0 ? (
                    <ul className="flex flex-wrap gap-2 pt-1" aria-label="Technologies du projet">
                      {technologies.map((technology) => (
                        <li key={technology}>
                          <Badge variant="secondary" className="gap-1.5 py-1 pr-1 pl-2.5">
                            {technology}
                            <button
                              type="button"
                              onClick={() =>
                                setTechnologies((previous) =>
                                  previous.filter((item) => item !== technology),
                                )
                              }
                              aria-label={`Retirer ${technology}`}
                              className="rounded-full p-0.5 transition-colors hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                              <X className="size-3" aria-hidden="true" />
                            </button>
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Aucune technologie ajoutée pour le moment.
                    </p>
                  )}

                  {suggestions.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs text-muted-foreground">Suggestions :</span>
                      {suggestions.map((technology) => (
                        <button
                          key={technology.id}
                          type="button"
                          onClick={() => addTechnology(technology.name)}
                          className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          <Plus className="size-3" aria-hidden="true" />
                          {technology.name}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </section>

              <Separator />

              <section className="space-y-4">
                <h3 className="text-base font-semibold">Publication et affichage</h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="sort_order"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ordre d&apos;affichage</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            max={999999}
                            step={1}
                            inputMode="numeric"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Les nombres les plus petits s&apos;affichent en premier.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="is_published"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between gap-4 rounded-lg border border-border p-3">
                          <div className="space-y-0.5">
                            <FormLabel className="text-sm font-medium">Publier le projet</FormLabel>
                            <FormDescription className="text-xs">
                              Visible sur le site public dès l&apos;enregistrement.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              aria-label="Publier le projet"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="is_featured"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between gap-4 rounded-lg border border-border p-3">
                          <div className="space-y-0.5">
                            <FormLabel className="text-sm font-medium">
                              Mettre en avant
                            </FormLabel>
                            <FormDescription className="text-xs">
                              Affiché comme projet à la une.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              aria-label="Mettre le projet en avant"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </section>

              <Separator />

              <section className="space-y-4">
                <h3 className="text-base font-semibold">Image de couverture</h3>

                {shownCoverUrl ? (
                  <img
                    src={shownCoverUrl}
                    alt="Aperçu de l'image de couverture"
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/9] w-full max-w-md rounded-lg border border-border object-cover"
                  />
                ) : (
                  <div className="flex aspect-[16/9] w-full max-w-md items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 text-sm text-muted-foreground">
                    {removeCover
                      ? "L'image de couverture sera supprimée à l'enregistrement."
                      : 'Aucune image de couverture'}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="project-cover">Choisir une image</Label>
                  <Input
                    key={coverInputKey}
                    id="project-cover"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverChange}
                    aria-invalid={coverError ? true : undefined}
                    className="max-w-md"
                  />
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG ou WebP — 4 Mo maximum.
                  </p>
                  {coverError ? (
                    <p role="alert" className="text-sm text-destructive">
                      {coverError}
                    </p>
                  ) : null}
                </div>

                {project?.cover_image_url && !coverFile ? (
                  removeCover ? (
                    <Button type="button" variant="outline" size="sm" onClick={cancelRemoveCover}>
                      Annuler la suppression de la couverture
                    </Button>
                  ) : (
                    <Button type="button" variant="outline" size="sm" onClick={handleRemoveCover}>
                      <Trash2 aria-hidden="true" />
                      Retirer la couverture
                    </Button>
                  )
                ) : null}
              </section>

              <Separator />

              <section className="space-y-4">
                <h3 className="text-base font-semibold">Référencement (SEO)</h3>

                <FormField
                  control={form.control}
                  name="meta_title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Titre SEO</FormLabel>
                      <FormControl>
                        <Input placeholder="Titre affiché dans les résultats de recherche" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="meta_description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description SEO</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="Résumé affiché dans les résultats de recherche."
                          className="resize-y"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </section>

              {isEdit && project ? (
                <>
                  <Separator />

                  <section className="space-y-4">
                    <h3 className="text-base font-semibold">Galerie d&apos;images</h3>

                    {gallery.length > 0 ? (
                      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {gallery.map((image) => (
                          <li
                            key={image.id}
                            className="group relative overflow-hidden rounded-lg border border-border bg-muted/30"
                          >
                            {image.url ? (
                              <img
                                src={image.url}
                                alt={image.alt_text || `Image de la galerie de ${project.title}`}
                                loading="lazy"
                                decoding="async"
                                className="aspect-[4/3] w-full object-cover"
                              />
                            ) : (
                              <div className="flex aspect-[4/3] items-center justify-center text-xs text-muted-foreground">
                                Image indisponible
                              </div>
                            )}
                            <div className="flex items-center justify-between gap-2 p-2">
                              <span className="truncate text-xs text-muted-foreground">
                                {image.alt_text || 'Sans texte alternatif'}
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => setImageToDelete(image)}
                                aria-label={`Supprimer l'image ${image.alt_text || image.id}`}
                                className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 aria-hidden="true" />
                              </Button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                        Aucune image dans la galerie pour le moment.
                      </p>
                    )}

                    <div className="rounded-lg border border-border bg-muted/20 p-4">
                      <p className="mb-3 text-sm font-medium">Ajouter une image</p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="gallery-image">Image</Label>
                          <Input
                            key={galleryInputKey}
                            id="gallery-image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleGalleryFileChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="gallery-alt">Texte alternatif</Label>
                          <Input
                            id="gallery-alt"
                            value={galleryAlt}
                            onChange={(event) => setGalleryAlt(event.target.value)}
                            placeholder="Description de l'image (accessibilité et SEO)"
                            maxLength={255}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="gallery-sort">Ordre d&apos;affichage</Label>
                          <Input
                            id="gallery-sort"
                            type="number"
                            min={0}
                            max={999999}
                            step={1}
                            inputMode="numeric"
                            value={gallerySort}
                            onChange={(event) => setGallerySort(event.target.value)}
                          />
                        </div>
                      </div>
                      {galleryError ? (
                        <p role="alert" className="mt-3 text-sm text-destructive">
                          {galleryError}
                        </p>
                      ) : null}
                      <p className="mt-3 text-xs text-muted-foreground">
                        JPG, PNG ou WebP — 4 Mo maximum par image.
                      </p>
                      <div className="mt-3">
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={handleUploadImage}
                          disabled={uploadImage.isPending}
                        >
                          {uploadImage.isPending ? (
                            <Loader2 className="animate-spin" aria-hidden="true" />
                          ) : (
                            <Plus aria-hidden="true" />
                          )}
                          {uploadImage.isPending ? 'Envoi en cours…' : "Ajouter à la galerie"}
                        </Button>
                      </div>
                    </div>
                  </section>
                </>
              ) : null}

              <DialogFooter className="border-t pt-4">
                <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                  Annuler
                </Button>
                <Button type="button" variant="outline" onClick={openPreview} disabled={isPending}>
                  <Eye aria-hidden="true" />
                  Aperçu
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending ? (
                    <Loader2 className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Save aria-hidden="true" />
                  )}
                  {isPending
                    ? 'Enregistrement…'
                    : isEdit
                      ? 'Enregistrer les modifications'
                      : 'Créer le projet'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {previewData ? (
        <ProjectPreviewDialog
          open
          onOpenChange={(nextOpen) => {
            if (!nextOpen) {
              setPreviewData(null)
            }
          }}
          data={previewData}
        />
      ) : null}

      <ConfirmDialog
        open={imageToDelete !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setImageToDelete(null)
          }
        }}
        title="Supprimer cette image ?"
        description="L'image sera retirée de la galerie du projet et supprimée définitivement."
        confirmLabel="Supprimer l'image"
        isPending={deleteImage.isPending}
        onConfirm={handleDeleteImage}
      />
    </>
  )
}
