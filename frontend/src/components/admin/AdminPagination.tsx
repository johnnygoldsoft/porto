import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from '@/components/ui/pagination'
import { cn } from '@/lib/utils'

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

interface AdminPaginationProps {
  page: number
  lastPage: number
  onPageChange: (page: number) => void
  disabled?: boolean
  className?: string
  label?: string
}

/** Pagination par boutons accessible, partagée par les listes d'administration. */
export function AdminPagination({
  page,
  lastPage,
  onPageChange,
  disabled = false,
  className,
  label = 'Pagination',
}: AdminPaginationProps) {
  if (lastPage <= 1) {
    return null
  }

  return (
    <Pagination aria-label={label} className={cn('justify-start sm:justify-center', className)}>
      <PaginationContent className="flex-wrap">
        <PaginationItem>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={disabled || page <= 1}
          >
            <ChevronLeft aria-hidden="true" />
            Précédent
          </Button>
        </PaginationItem>

        {getPageItems(page, lastPage).map((item, index) =>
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
                onClick={() => onPageChange(item)}
                disabled={disabled && item !== page}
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
            onClick={() => onPageChange(page + 1)}
            disabled={disabled || page >= lastPage}
          >
            Suivant
            <ChevronRight aria-hidden="true" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
