import {
  Eye,
  EyeOff,
  FolderKanban,
  Globe,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  Star,
  Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { AdminPagination } from '@/components/admin/AdminPagination'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { ProjectFormDialog } from '@/components/admin/projects/ProjectFormDialog'
import { ProjectPreviewDialog } from '@/components/admin/projects/ProjectPreviewDialog'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { AdminPageHeader } from '@/components/shared/AdminPageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import type { AdminProjectFilters, AdminProjectStatus } from '@/features/projects/api'
import {
  useAdminProjects,
  useDeleteAdminProject,
  useFeatureAdminProject,
  usePublishAdminProject,
} from '@/features/projects/hooks'
import { projectToPreviewData } from '@/features/projects/preview'
import { usePageTitle } from '@/hooks/use-page-title'
import { toApiError } from '@/lib/errors'
import { formatPeriodDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { AdminProject } from '@/types/entities'

type FeaturedFilter = 'all' | 'featured'

interface ProjectsFilterState {
  search: string
  status: AdminProjectStatus
  featured: FeaturedFilter
  page: number
  perPage: number
}

const DEFAULT_FILTERS: ProjectsFilterState = {
  search: '',
  status: 'all',
  featured: 'all',
  page: 1,
  perPage: 10,
}

function ProjectsSkeleton() {
  return (
    <div className="list-enter space-y-4" aria-busy="true" aria-label="Chargement des projets">
      <Skeleton className="h-56 rounded-xl" />
      <Skeleton className="h-24 rounded-xl" />
      <Skeleton className="h-24 rounded-xl" />
    </div>
  )
}

export function AdminProjectsPage() {
  usePageTitle('Projets — Administration')

  const [filterState, setFilterState] = useState<ProjectsFilterState>(DEFAULT_FILTERS)
  const [searchInput, setSearchInput] = useState('')

  const filters: AdminProjectFilters = {
    search: filterState.search,
    status: filterState.status,
    featured: filterState.featured === 'featured' ? true : undefined,
    page: filterState.page,
    perPage: filterState.perPage,
  }

  const { data, isPending, isError, error, refetch, isFetching } = useAdminProjects(filters)
  const publishProject = usePublishAdminProject()
  const featureProject = useFeatureAdminProject()
  const deleteProject = useDeleteAdminProject()

  const [editing, setEditing] = useState<AdminProject | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [deleting, setDeleting] = useState<AdminProject | null>(null)
  const [previewing, setPreviewing] = useState<AdminProject | null>(null)

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const search = searchInput.trim()

      if (search !== filterState.search) {
        setFilterState((previous) => ({ ...previous, search, page: 1 }))
      }
    }, 350)

    return () => window.clearTimeout(handle)
  }, [searchInput, filterState.search])

  const projects = data?.data ?? []
  const meta = data?.meta
  const page = meta?.current_page ?? filterState.page
  const lastPage = meta?.last_page ?? 1

  const hasActiveFilters =
    filterState.search !== '' || filterState.status !== 'all' || filterState.featured !== 'all'

  const editingCurrent =
    editing !== null ? (projects.find((project) => project.id === editing.id) ?? editing) : null
  const previewingCurrent =
    previewing !== null
      ? (projects.find((project) => project.id === previewing.id) ?? previewing)
      : null

  const updateFilters = (patch: Partial<ProjectsFilterState>) => {
    setFilterState((previous) => ({ ...previous, ...patch, page: 1 }))
  }

  const resetFilters = () => {
    setSearchInput('')
    setFilterState(DEFAULT_FILTERS)
  }

  const closeForm = () => {
    setIsCreating(false)
    setEditing(null)
  }

  const handlePublish = (project: AdminProject) => {
    publishProject.mutate(
      { id: project.id, isPublished: !project.is_published },
      {
        onSuccess: (response) => toast.success(response.message),
        onError: (mutationError) => toast.error(toApiError(mutationError).message),
      },
    )
  }

  const handleFeature = (project: AdminProject) => {
    featureProject.mutate(
      { id: project.id, isFeatured: !project.is_featured },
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

    deleteProject.mutate(deleting.id, {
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
        title="Projets"
        description="Créer, modifier, publier et ordonner les projets présentés sur le site public."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={cn(isFetching && 'animate-spin')} aria-hidden="true" />
              Actualiser
            </Button>
            <Button type="button" onClick={() => setIsCreating(true)}>
              <Plus aria-hidden="true" />
              Nouveau projet
            </Button>
          </>
        }
      />

      <Card className="animate-enter-up mb-5 shadow-soft">
        <CardContent className="px-4 py-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="projects-search">Recherche</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="projects-search"
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Titre, slug ou résumé…"
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="projects-status">Statut</Label>
              <Select
                value={filterState.status}
                onValueChange={(value) => updateFilters({ status: value as AdminProjectStatus })}
              >
                <SelectTrigger id="projects-status" className="w-full">
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="published">Publiés</SelectItem>
                  <SelectItem value="draft">Brouillons</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="projects-featured">Mise en avant</Label>
              <Select
                value={filterState.featured}
                onValueChange={(value) => updateFilters({ featured: value as FeaturedFilter })}
              >
                <SelectTrigger id="projects-featured" className="w-full">
                  <SelectValue placeholder="Tous les projets" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les projets</SelectItem>
                  <SelectItem value="featured">À la une uniquement</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {hasActiveFilters ? (
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
              <p className="text-xs text-muted-foreground">
                {meta
                  ? `${meta.total} projet${meta.total > 1 ? 's' : ''} trouvé${meta.total > 1 ? 's' : ''}`
                  : 'Filtres actifs'}
              </p>
              <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
                <RotateCcw aria-hidden="true" />
                Réinitialiser les filtres
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {isError ? (
        <QueryError
          error={error}
          onRetry={() => void refetch()}
          title="Les projets n'ont pas pu être chargés"
          className="mb-6"
        />
      ) : null}

      {isPending ? <ProjectsSkeleton /> : null}

      {!isPending && !isError && projects.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={SearchX}
            title="Aucun projet ne correspond aux filtres"
            description="Essayez une autre recherche ou un autre statut."
            action={
              <Button type="button" variant="outline" onClick={resetFilters}>
                <RotateCcw aria-hidden="true" />
                Réinitialiser les filtres
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={FolderKanban}
            title="Aucun projet enregistré"
            description="Créez votre premier projet, ajoutez une image de couverture et publiez-le sur le site public."
            action={
              <Button type="button" onClick={() => setIsCreating(true)}>
                <Plus aria-hidden="true" />
                Créer un projet
              </Button>
            }
          />
        )
      ) : null}

      {!isPending && !isError && projects.length > 0 ? (
        <div className="space-y-4">
          <Card className="gap-0 overflow-hidden py-0 shadow-soft">
            <CardContent className="p-0">
              <ul className="list-enter divide-y divide-border">
                {projects.map((project) => {
                  const isPublishing =
                    publishProject.isPending && publishProject.variables?.id === project.id
                  const isFeaturing =
                    featureProject.isPending && featureProject.variables?.id === project.id
                  const dateLabel = formatPeriodDate(project.project_date)

                  return (
                    <li
                      key={project.id}
                      className="group flex flex-col gap-4 px-4 py-4 transition-colors duration-200 hover:bg-muted/40 sm:px-6 xl:flex-row xl:items-center xl:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-4">
                        {project.cover_image_url ? (
                          <img
                            src={project.cover_image_url}
                            alt={`Couverture de ${project.title}`}
                            loading="lazy"
                            decoding="async"
                            className="hidden aspect-[16/10] w-28 shrink-0 rounded-lg border border-border object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] sm:block motion-reduce:group-hover:scale-100"
                          />
                        ) : (
                          <span className="hidden aspect-[16/10] w-28 shrink-0 items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 text-muted-foreground sm:flex">
                            <FolderKanban className="size-5" aria-hidden="true" />
                          </span>
                        )}

                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold">{project.title}</p>
                            {project.is_featured ? (
                              <Badge variant="outline">
                                <Star className="fill-current" aria-hidden="true" />À la une
                              </Badge>
                            ) : null}
                            {project.is_published ? (
                              <Badge className="border-success/25 bg-success/10 text-success">
                                Publié
                              </Badge>
                            ) : (
                              <Badge className="border-warning/25 bg-warning/10 text-warning">
                                Brouillon
                              </Badge>
                            )}
                            {project.gallery.length > 0 ? (
                              <Badge variant="secondary">
                                {project.gallery.length} image{project.gallery.length > 1 ? 's' : ''}
                              </Badge>
                            ) : null}
                          </div>

                          <p className="text-xs break-all text-muted-foreground">
                            /projets/{project.slug}
                            {project.category ? ` · ${project.category}` : ''}
                            {dateLabel ? ` · ${dateLabel}` : ''}
                            {` · Ordre ${project.sort_order}`}
                          </p>

                          <p className="line-clamp-2 max-w-2xl text-xs text-muted-foreground">
                            {project.excerpt}
                          </p>

                          {project.technologies.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {project.technologies.slice(0, 5).map((technology) => (
                                <Badge key={technology.id} variant="outline">
                                  {technology.name}
                                </Badge>
                              ))}
                              {project.technologies.length > 5 ? (
                                <Badge variant="outline">+{project.technologies.length - 5}</Badge>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1 self-end xl:self-auto">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Aperçu de ${project.title}`}
                          title="Aperçu"
                          onClick={() => setPreviewing(project)}
                        >
                          <Eye aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Modifier ${project.title}`}
                          title="Modifier"
                          onClick={() => setEditing(project)}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={
                            project.is_published
                              ? `Dépublier ${project.title}`
                              : `Publier ${project.title}`
                          }
                          title={project.is_published ? 'Dépublier' : 'Publier'}
                          disabled={isPublishing}
                          onClick={() => handlePublish(project)}
                          className={cn(
                            project.is_published
                              ? 'text-success hover:bg-success/10 hover:text-success'
                              : 'text-warning hover:bg-warning/10 hover:text-warning',
                          )}
                        >
                          {project.is_published ? (
                            <EyeOff aria-hidden="true" />
                          ) : (
                            <Globe aria-hidden="true" />
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={
                            project.is_featured
                              ? `Retirer ${project.title} des mises en avant`
                              : `Mettre ${project.title} en avant`
                          }
                          title={project.is_featured ? 'Retirer des mises en avant' : 'Mettre en avant'}
                          disabled={isFeaturing}
                          onClick={() => handleFeature(project)}
                          className={cn(
                            project.is_featured
                              ? 'text-warning hover:bg-warning/10 hover:text-warning'
                              : 'text-muted-foreground',
                          )}
                        >
                          <Star
                            className={cn(project.is_featured && 'fill-current')}
                            aria-hidden="true"
                          />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Supprimer ${project.title}`}
                          title="Supprimer"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeleting(project)}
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

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {meta
                ? `${meta.total} projet${meta.total > 1 ? 's' : ''} · page ${page} sur ${lastPage}`
                : `${projects.length} projet${projects.length > 1 ? 's' : ''}`}
            </p>
            <AdminPagination
              page={page}
              lastPage={lastPage}
              onPageChange={(nextPage) =>
                setFilterState((previous) => ({ ...previous, page: nextPage }))
              }
              disabled={isFetching}
              label="Pagination des projets"
            />
          </div>
        </div>
      ) : null}

      {isCreating || editingCurrent ? (
        <ProjectFormDialog
          key={editingCurrent?.id ?? 'new'}
          project={editingCurrent}
          onClose={closeForm}
        />
      ) : null}

      {previewingCurrent ? (
        <ProjectPreviewDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setPreviewing(null)
            }
          }}
          data={projectToPreviewData(previewingCurrent)}
        />
      ) : null}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleting(null)
          }
        }}
        title="Supprimer ce projet ?"
        description={
          deleting
            ? `« ${deleting.title} » sera supprimé définitivement avec sa couverture et sa galerie d'images. Cette action est irréversible.`
            : ''
        }
        confirmLabel="Supprimer le projet"
        isPending={deleteProject.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
