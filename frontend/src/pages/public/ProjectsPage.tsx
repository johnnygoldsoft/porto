import { ChevronLeft, ChevronRight, FolderKanban, Search, SearchX, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { ProjectCard } from '@/components/public/ProjectCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { Reveal } from '@/components/shared/Reveal'
import { SectionDisabled } from '@/components/shared/SectionDisabled'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from '@/components/ui/pagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortfolio } from '@/features/portfolio/hooks'
import { useProjects } from '@/features/projects/hooks'
import { usePageMeta } from '@/hooks/use-page-meta'
import type { ProjectFilters } from '@/lib/query-keys'
import { isSectionEnabled } from '@/lib/sections'
import { cn } from '@/lib/utils'
import type { Project } from '@/types/entities'

const PAGE_SIZE = 9
const ALL_VALUE = 'all'
const PAGE_DESCRIPTION =
  'Réalisations et expérimentations publiées, avec leurs technologies et leur fiche détaillée.'

interface FilterOptions {
  categories: string[]
  technologies: Array<{ slug: string; name: string }>
}

/** Catégories et technologies disponibles, dérivées des projets publiés renvoyés par l'API. */
function getFilterOptions(projects: Project[]): FilterOptions {
  const categorySet = new Set<string>()
  const technologyMap = new Map<string, string>()

  for (const project of projects) {
    const category = project.category?.trim()

    if (category) {
      categorySet.add(category)
    }

    for (const technology of project.technologies) {
      if (!technologyMap.has(technology.slug)) {
        technologyMap.set(technology.slug, technology.name)
      }
    }
  }

  return {
    categories: [...categorySet].sort((a, b) => a.localeCompare(b, 'fr')),
    technologies: [...technologyMap.entries()]
      .map(([slug, name]) => ({ slug, name }))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr')),
  }
}

/** Numéros de page à afficher avec des ellipses autour de la page courante. */
function getPageItems(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages = new Set<number>([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b)
  const items: Array<number | 'ellipsis'> = []
  let previous = 0

  for (const page of sorted) {
    if (page - previous > 1) {
      items.push('ellipsis')
    }

    items.push(page)
    previous = page
  }

  return items
}

function ProjectsPageSkeleton() {
  return (
    <>
      <PageHeader title="Projets" description={PAGE_DESCRIPTION} />
      <div className="container-page py-16 lg:py-24">
        <div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="Chargement des projets"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-96 rounded-xl" />
          ))}
        </div>
      </div>
    </>
  )
}

export function ProjectsPage() {
  const {
    data: portfolio,
    isPending: isPortfolioPending,
    isError: isPortfolioError,
    error: portfolioError,
    refetch: refetchPortfolio,
  } = usePortfolio()

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [technology, setTechnology] = useState('')
  const [page, setPage] = useState(1)
  const listTopRef = useRef<HTMLDivElement>(null)

  const sectionEnabled = !portfolio || isSectionEnabled(portfolio.settings, 'projects')

  const filters: ProjectFilters = {
    category: category || undefined,
    technology: technology || undefined,
    search: search || undefined,
    page,
    perPage: PAGE_SIZE,
  }

  const {
    data: projectsPage,
    isPending: isProjectsPending,
    isError: isProjectsError,
    error: projectsError,
    isFetching: isProjectsFetching,
    refetch: refetchProjects,
  } = useProjects(filters, { enabled: sectionEnabled })

  usePageMeta({
    title: portfolio ? `Projets — ${portfolio.settings.site_name}` : 'Projets',
    description:
      portfolio?.profile?.seo_description ?? portfolio?.settings.seo_global_description,
  })

  if (portfolio && !sectionEnabled) {
    return <SectionDisabled title="Projets" />
  }

  if (isPortfolioPending) {
    return <ProjectsPageSkeleton />
  }

  if (isPortfolioError) {
    return (
      <>
        <PageHeader title="Projets" description={PAGE_DESCRIPTION} />
        <div className="container-page py-16">
          <QueryError
            error={portfolioError}
            onRetry={() => {
              void refetchPortfolio()
              void refetchProjects()
            }}
            title="Les projets n'ont pas pu être chargés"
          />
        </div>
      </>
    )
  }

  const publishedProjects = portfolio.projects
  const { categories, technologies } = getFilterOptions(publishedProjects)
  const showFilters =
    publishedProjects.length > 3 || categories.length > 1 || technologies.length > 1
  const contactEnabled = isSectionEnabled(portfolio.settings, 'contact')
  const hasActiveFilters = Boolean(category || technology || search)

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSearch(searchInput.trim())
    setPage(1)
  }

  const clearSearch = () => {
    setSearchInput('')
    setSearch('')
    setPage(1)
  }

  const resetFilters = () => {
    setSearchInput('')
    setSearch('')
    setCategory('')
    setTechnology('')
    setPage(1)
  }

  const goToPage = (nextPage: number) => {
    const lastPage = projectsPage?.meta.last_page ?? 1
    const clamped = Math.min(Math.max(nextPage, 1), lastPage)

    if (clamped !== page) {
      setPage(clamped)
      listTopRef.current?.scrollIntoView({ block: 'start' })
    }
  }

  return (
    <>
      <PageHeader title="Projets" description={PAGE_DESCRIPTION} />

      <section className="section-padding" aria-labelledby="projects-list-heading">
        <div className="container-page space-y-8">
          <h2 id="projects-list-heading" className="sr-only">
            Liste des projets publiés
          </h2>
          <div ref={listTopRef} className="scroll-mt-24" />

          {showFilters ? (
            <div className="animate-enter-up rounded-xl border border-border bg-card p-4 shadow-soft sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
                <form role="search" onSubmit={handleSearchSubmit} className="flex-1 space-y-2">
                  <Label htmlFor="projects-search">Rechercher</Label>
                  <div className="flex gap-2">
                    <div className="relative min-w-0 flex-1">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <Input
                        id="projects-search"
                        type="search"
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder="Titre ou résumé d'un projet…"
                        className="pr-9 pl-9"
                      />
                      {searchInput ? (
                        <button
                          type="button"
                          onClick={clearSearch}
                          aria-label="Effacer la recherche"
                          className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          <X className="size-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                    <Button type="submit" variant="secondary" className="shrink-0">
                      Rechercher
                    </Button>
                  </div>
                </form>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:flex lg:items-end">
                  {categories.length > 1 ? (
                    <div className="space-y-2">
                      <Label htmlFor="projects-category">Catégorie</Label>
                      <Select
                        value={category || ALL_VALUE}
                        onValueChange={(value) => {
                          setCategory(value === ALL_VALUE ? '' : value)
                          setPage(1)
                        }}
                      >
                        <SelectTrigger id="projects-category" className="w-full sm:w-52">
                          <SelectValue placeholder="Toutes les catégories" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={ALL_VALUE}>Toutes les catégories</SelectItem>
                          {categories.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : null}

                  {technologies.length > 1 ? (
                    <div className="space-y-2">
                      <Label htmlFor="projects-technology">Technologie</Label>
                      <Select
                        value={technology || ALL_VALUE}
                        onValueChange={(value) => {
                          setTechnology(value === ALL_VALUE ? '' : value)
                          setPage(1)
                        }}
                      >
                        <SelectTrigger id="projects-technology" className="w-full sm:w-52">
                          <SelectValue placeholder="Toutes les technologies" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={ALL_VALUE}>Toutes les technologies</SelectItem>
                          {technologies.map((item) => (
                            <SelectItem key={item.slug} value={item.slug}>
                              {item.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : null}

                  {hasActiveFilters ? (
                    <Button type="button" variant="ghost" onClick={resetFilters} className="self-end">
                      <X aria-hidden="true" />
                      Réinitialiser
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {isProjectsError ? (
            <QueryError
              error={projectsError}
              onRetry={() => void refetchProjects()}
              title="Les projets n'ont pas pu être chargés"
            />
          ) : isProjectsPending || !projectsPage ? (
            <div
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
              aria-label="Chargement des projets"
            >
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-96 rounded-xl" />
              ))}
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {projectsPage.meta.total === 0
                  ? 'Aucun projet trouvé.'
                  : projectsPage.meta.from && projectsPage.meta.to
                    ? `Affichage de ${projectsPage.meta.from} à ${projectsPage.meta.to} sur ${projectsPage.meta.total} ${projectsPage.meta.total > 1 ? 'projets' : 'projet'}`
                    : `${projectsPage.meta.total} ${projectsPage.meta.total > 1 ? 'projets' : 'projet'}`}
              </p>

              {projectsPage.data.length === 0 ? (
                hasActiveFilters ? (
                  <EmptyState
                    icon={SearchX}
                    title="Aucun projet ne correspond à votre recherche"
                    description="Essayez d'élargir vos critères ou réinitialisez les filtres pour voir tous les projets publiés."
                    action={
                      <Button type="button" variant="outline" onClick={resetFilters}>
                        <X aria-hidden="true" />
                        Réinitialiser les filtres
                      </Button>
                    }
                  />
                ) : (
                  <EmptyState
                    icon={FolderKanban}
                    title="Les projets seront bientôt en ligne"
                    description="Aucun projet n'est publié pour le moment. Les réalisations ajoutées depuis l'administration apparaîtront ici."
                    action={
                      contactEnabled ? (
                        <Button asChild variant="outline">
                          <Link to="/contact">Discutons de votre projet</Link>
                        </Button>
                      ) : undefined
                    }
                  />
                )
              ) : (
                <>
                  <div
                    className={cn(
                      'grid gap-6 transition-opacity duration-300 sm:grid-cols-2 lg:grid-cols-3',
                      isProjectsFetching && 'opacity-70',
                    )}
                    aria-busy={isProjectsFetching}
                  >
                    {projectsPage.data.map((project, index) => (
                      <Reveal
                        key={project.id}
                        delay={Math.min(index * 60, 300)}
                        className="h-full"
                      >
                        <ProjectCard project={project} />
                      </Reveal>
                    ))}
                  </div>

                  {projectsPage.meta.last_page > 1 ? (
                    <Pagination aria-label="Pagination des projets" className="pt-2">
                      <PaginationContent className="flex-wrap">
                        <PaginationItem>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => goToPage(page - 1)}
                            disabled={page <= 1 || isProjectsFetching}
                          >
                            <ChevronLeft aria-hidden="true" />
                            Précédent
                          </Button>
                        </PaginationItem>

                        {getPageItems(page, projectsPage.meta.last_page).map((item, index) =>
                          item === 'ellipsis' ? (
                            <PaginationItem key={`ellipsis-${index}`}>
                              <PaginationEllipsis />
                            </PaginationItem>
                          ) : (
                            <PaginationItem key={item}>
                              <Button
                                type="button"
                                variant={item === page ? 'outline' : 'ghost'}
                                size="icon"
                                aria-label={`Page ${item}`}
                                aria-current={item === page ? 'page' : undefined}
                                onClick={() => goToPage(item)}
                                disabled={isProjectsFetching && item !== page}
                              >
                                {item}
                              </Button>
                            </PaginationItem>
                          ),
                        )}

                        <PaginationItem>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => goToPage(page + 1)}
                            disabled={
                              page >= projectsPage.meta.last_page || isProjectsFetching
                            }
                          >
                            Suivant
                            <ChevronRight aria-hidden="true" />
                          </Button>
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  ) : null}
                </>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}
