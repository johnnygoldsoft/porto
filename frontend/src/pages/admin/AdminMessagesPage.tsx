import {
  Archive,
  ArchiveRestore,
  Eye,
  Mail,
  MailOpen,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { AdminPagination } from '@/components/admin/AdminPagination'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { EmptyState } from '@/components/feedback/EmptyState'
import { QueryError } from '@/components/feedback/QueryError'
import { AdminPageHeader } from '@/components/shared/AdminPageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { AdminMessageFilters, AdminMessageStatus } from '@/features/messages/api'
import {
  useAdminMessages,
  useArchiveAdminMessage,
  useDeleteAdminMessage,
  useMarkAdminMessageRead,
} from '@/features/messages/hooks'
import { usePageTitle } from '@/hooks/use-page-title'
import { toApiError } from '@/lib/errors'
import { formatDateTime, getInitials } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ContactMessage } from '@/types/entities'

const DEFAULT_FILTERS: AdminMessageFilters = {
  search: '',
  status: 'all',
  date_from: '',
  date_to: '',
  page: 1,
  perPage: 15,
}

function MessageStatusBadges({ message }: { message: ContactMessage }) {
  return (
    <>
      {message.archived_at ? (
        <Badge variant="outline">Archivé</Badge>
      ) : null}
      {!message.is_read ? (
        <Badge className="border-warning/25 bg-warning/10 text-warning">Non lu</Badge>
      ) : (
        <Badge className="border-success/25 bg-success/10 text-success">Lu</Badge>
      )}
    </>
  )
}

interface MessageDetailDialogProps {
  message: ContactMessage
  onClose: () => void
  onToggleRead: () => void
  onToggleArchive: () => void
  onDelete: () => void
  isReadPending: boolean
  isArchivePending: boolean
}

function MessageDetailDialog({
  message,
  onClose,
  onToggleRead,
  onToggleArchive,
  onDelete,
  isReadPending,
  isArchivePending,
}: MessageDetailDialogProps) {
  const receivedAt = formatDateTime(message.created_at) ?? '—'

  return (
    <Dialog
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose()
        }
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="pr-8 text-left break-words">{message.subject}</DialogTitle>
          <DialogDescription>Reçu le {receivedAt}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                {getInitials(message.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{message.name}</p>
                <a
                  href={`mailto:${encodeURIComponent(message.email)}`}
                  className="block truncate text-xs text-primary underline-offset-4 hover:underline"
                >
                  {message.email}
                </a>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <MessageStatusBadges message={message} />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Message
            </p>
            <div className="rounded-lg border border-border bg-card p-4 text-sm leading-relaxed break-words whitespace-pre-wrap">
              {message.message}
            </div>
            <p className="text-xs text-muted-foreground">
              Le contenu est affiché en texte brut : aucun code HTML n&apos;est interprété.
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 aria-hidden="true" />
            Supprimer
          </Button>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onToggleRead}
              disabled={isReadPending}
            >
              {message.is_read ? (
                <>
                  <Mail aria-hidden="true" />
                  Marquer comme non lu
                </>
              ) : (
                <>
                  <MailOpen aria-hidden="true" />
                  Marquer comme lu
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onToggleArchive}
              disabled={isArchivePending}
            >
              {message.archived_at ? (
                <>
                  <ArchiveRestore aria-hidden="true" />
                  Désarchiver
                </>
              ) : (
                <>
                  <Archive aria-hidden="true" />
                  Archiver
                </>
              )}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Fermer
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function AdminMessagesPage() {
  usePageTitle('Messages — Administration')

  const [filters, setFilters] = useState<AdminMessageFilters>(DEFAULT_FILTERS)
  const [searchInput, setSearchInput] = useState('')

  const { data, isPending, isError, error, refetch, isFetching } = useAdminMessages(filters)
  const markRead = useMarkAdminMessageRead()
  const archiveMessage = useArchiveAdminMessage()
  const deleteMessage = useDeleteAdminMessage()

  const [selected, setSelected] = useState<ContactMessage | null>(null)
  const [deleting, setDeleting] = useState<ContactMessage | null>(null)

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const search = searchInput.trim()

      if (search !== (filters.search ?? '')) {
        setFilters((previous) => ({ ...previous, search, page: 1 }))
      }
    }, 350)

    return () => window.clearTimeout(handle)
  }, [searchInput, filters.search])

  const messages = data?.data ?? []
  const meta = data?.meta
  const page = meta?.current_page ?? filters.page ?? 1
  const lastPage = meta?.last_page ?? 1

  const selectedCurrent =
    selected !== null ? (messages.find((message) => message.id === selected.id) ?? selected) : null

  const hasActiveFilters =
    (filters.search ?? '') !== '' ||
    (filters.status ?? 'all') !== 'all' ||
    (filters.date_from ?? '') !== '' ||
    (filters.date_to ?? '') !== ''

  const updateFilters = (patch: Partial<AdminMessageFilters>) => {
    setFilters((previous) => ({ ...previous, ...patch, page: 1 }))
  }

  const resetFilters = () => {
    setSearchInput('')
    setFilters(DEFAULT_FILTERS)
  }

  const handleDateFromChange = (value: string) => {
    setFilters((previous) => {
      const dateTo =
        value !== '' && (previous.date_to ?? '') !== '' && (previous.date_to ?? '') < value
          ? ''
          : (previous.date_to ?? '')

      return { ...previous, date_from: value, date_to: dateTo, page: 1 }
    })
  }

  const handleMarkRead = (message: ContactMessage, isRead: boolean, silent = false) => {
    markRead.mutate(
      { id: message.id, isRead },
      {
        onSuccess: (response) => {
          if (!silent) {
            toast.success(response.message)
          }
          setSelected((previous) =>
            previous && previous.id === message.id ? response.data : previous,
          )
        },
        onError: (mutationError) => {
          if (!silent) {
            toast.error(toApiError(mutationError).message)
          }
        },
      },
    )
  }

  const handleOpenMessage = (message: ContactMessage) => {
    setSelected(message)

    // Un message non lu est automatiquement marqué comme lu à l'ouverture.
    if (!message.is_read) {
      handleMarkRead(message, true, true)
    }
  }

  const handleArchive = (message: ContactMessage) => {
    archiveMessage.mutate(
      { id: message.id, archived: message.archived_at === null },
      {
        onSuccess: (response) => {
          toast.success(response.message)
          setSelected((previous) =>
            previous && previous.id === message.id ? response.data : previous,
          )
        },
        onError: (mutationError) => toast.error(toApiError(mutationError).message),
      },
    )
  }

  const handleDelete = () => {
    if (!deleting) {
      return
    }

    deleteMessage.mutate(deleting.id, {
      onSuccess: (response) => {
        toast.success(response.message)
        setSelected((previous) => (previous && previous.id === deleting.id ? null : previous))
        setDeleting(null)
      },
      onError: (mutationError) => toast.error(toApiError(mutationError).message),
    })
  }

  return (
    <div>
      <AdminPageHeader
        title="Messages"
        description="Consulter les messages reçus depuis le formulaire de contact, les marquer comme lus ou les archiver."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={cn(isFetching && 'animate-spin')} aria-hidden="true" />
            Actualiser
          </Button>
        }
      />

      <Card className="animate-enter-up mb-5 shadow-soft">
        <CardContent className="px-4 py-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-1.5 md:col-span-2 xl:col-span-1">
              <Label htmlFor="messages-search">Recherche</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="messages-search"
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Nom, email, sujet, message…"
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="messages-status">Statut</Label>
              <Select
                value={filters.status ?? 'all'}
                onValueChange={(value) => updateFilters({ status: value as AdminMessageStatus })}
              >
                <SelectTrigger id="messages-status" className="w-full">
                  <SelectValue placeholder="Tous les messages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Boîte de réception</SelectItem>
                  <SelectItem value="unread">Non lus</SelectItem>
                  <SelectItem value="read">Lus</SelectItem>
                  <SelectItem value="archived">Archivés</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="messages-date-from">Reçus depuis le</Label>
              <Input
                id="messages-date-from"
                type="date"
                value={filters.date_from ?? ''}
                max={filters.date_to || undefined}
                onChange={(event) => handleDateFromChange(event.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="messages-date-to">Reçus jusqu&apos;au</Label>
              <Input
                id="messages-date-to"
                type="date"
                value={filters.date_to ?? ''}
                min={filters.date_from || undefined}
                onChange={(event) => updateFilters({ date_to: event.target.value })}
              />
            </div>
          </div>

          {hasActiveFilters ? (
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
              <p className="text-xs text-muted-foreground">
                {meta ? `${meta.total} message${meta.total > 1 ? 's' : ''} trouvé${meta.total > 1 ? 's' : ''}` : 'Filtres actifs'}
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
          title="Les messages n'ont pas pu être chargés"
          className="mb-6"
        />
      ) : null}

      {isPending ? (
        <div aria-busy="true" aria-label="Chargement des messages">
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : null}

      {!isPending && !isError && messages.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={SearchX}
            title="Aucun message ne correspond aux filtres"
            description="Essayez une autre recherche, un autre statut ou une autre période."
            action={
              <Button type="button" variant="outline" onClick={resetFilters}>
                <RotateCcw aria-hidden="true" />
                Réinitialiser les filtres
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Mail}
            title="Aucun message reçu"
            description="Les messages envoyés depuis le formulaire de contact du site apparaîtront ici."
          />
        )
      ) : null}

      {!isPending && !isError && messages.length > 0 ? (
        <div className="space-y-4">
          <Card className="gap-0 overflow-hidden py-0 shadow-soft">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-4 sm:pl-6">Expéditeur</TableHead>
                    <TableHead>Sujet</TableHead>
                    <TableHead>Reçu le</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="pr-4 text-right sm:pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="list-enter">
                  {messages.map((message) => {
                    const isReadPending =
                      markRead.isPending && markRead.variables?.id === message.id
                    const isArchivePending =
                      archiveMessage.isPending && archiveMessage.variables?.id === message.id

                    return (
                      <TableRow
                        key={message.id}
                        className={cn(
                          'transition-colors duration-200 hover:bg-muted/40',
                          !message.is_read && 'bg-warning/[0.04]',
                        )}
                      >
                        <TableCell className="py-3 pl-4 align-top sm:pl-6">
                          <p className="text-sm font-medium">{message.name}</p>
                          <p className="max-w-[200px] truncate text-xs text-muted-foreground">
                            {message.email}
                          </p>
                        </TableCell>
                        <TableCell className="max-w-[320px] py-3 align-top whitespace-normal">
                          <button
                            type="button"
                            onClick={() => handleOpenMessage(message)}
                            className="text-left text-sm underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                          >
                            <span
                              className={cn(
                                'flex items-start gap-2',
                                !message.is_read && 'font-semibold',
                              )}
                            >
                              {!message.is_read ? (
                                <span
                                  className="mt-1.5 size-2 shrink-0 rounded-full bg-warning"
                                  aria-label="Non lu"
                                />
                              ) : null}
                              <span className="line-clamp-2">{message.subject}</span>
                            </span>
                          </button>
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {message.message}
                          </p>
                        </TableCell>
                        <TableCell className="py-3 align-top text-xs whitespace-nowrap text-muted-foreground">
                          {formatDateTime(message.created_at) ?? '—'}
                        </TableCell>
                        <TableCell className="py-3 align-top">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <MessageStatusBadges message={message} />
                          </div>
                        </TableCell>
                        <TableCell className="py-3 pr-4 text-right align-top sm:pr-6">
                          <div className="flex items-center justify-end gap-0.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Ouvrir le message de ${message.name}`}
                              title="Ouvrir"
                              onClick={() => handleOpenMessage(message)}
                            >
                              <Eye aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={
                                message.is_read
                                  ? `Marquer comme non lu le message de ${message.name}`
                                  : `Marquer comme lu le message de ${message.name}`
                              }
                              title={message.is_read ? 'Marquer comme non lu' : 'Marquer comme lu'}
                              disabled={isReadPending}
                              onClick={() => handleMarkRead(message, !message.is_read)}
                            >
                              {message.is_read ? (
                                <Mail aria-hidden="true" />
                              ) : (
                                <MailOpen aria-hidden="true" />
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={
                                message.archived_at
                                  ? `Désarchiver le message de ${message.name}`
                                  : `Archiver le message de ${message.name}`
                              }
                              title={message.archived_at ? 'Désarchiver' : 'Archiver'}
                              disabled={isArchivePending}
                              onClick={() => handleArchive(message)}
                            >
                              {message.archived_at ? (
                                <ArchiveRestore aria-hidden="true" />
                              ) : (
                                <Archive aria-hidden="true" />
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Supprimer le message de ${message.name}`}
                              title="Supprimer"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setDeleting(message)}
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {meta
                ? `${meta.total} message${meta.total > 1 ? 's' : ''} · page ${page} sur ${lastPage}`
                : `${messages.length} message${messages.length > 1 ? 's' : ''}`}
            </p>
            <AdminPagination
              page={page}
              lastPage={lastPage}
              onPageChange={(nextPage) =>
                setFilters((previous) => ({ ...previous, page: nextPage }))
              }
              disabled={isFetching}
              label="Pagination des messages"
            />
          </div>
        </div>
      ) : null}

      {selectedCurrent ? (
        <MessageDetailDialog
          message={selectedCurrent}
          onClose={() => setSelected(null)}
          onToggleRead={() => handleMarkRead(selectedCurrent, !selectedCurrent.is_read)}
          onToggleArchive={() => handleArchive(selectedCurrent)}
          onDelete={() => setDeleting(selectedCurrent)}
          isReadPending={markRead.isPending && markRead.variables?.id === selectedCurrent.id}
          isArchivePending={
            archiveMessage.isPending && archiveMessage.variables?.id === selectedCurrent.id
          }
        />
      ) : null}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleting(null)
          }
        }}
        title="Supprimer ce message ?"
        description={
          deleting
            ? `Le message « ${deleting.subject} » envoyé par ${deleting.name} sera supprimé définitivement.`
            : ''
        }
        confirmLabel="Supprimer le message"
        isPending={deleteMessage.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
