import { del, get, patch } from '@/services/api'
import type { ApiResponse, PaginatedResponse } from '@/types/api'
import type { ContactMessage } from '@/types/entities'

export type AdminMessageStatus = 'all' | 'unread' | 'read' | 'archived'

export type AdminMessageFilters = {
  search?: string
  status?: AdminMessageStatus
  date_from?: string
  date_to?: string
  page?: number
  perPage?: number
}

type QueryParams = Record<string, string | number>

function buildMessageParams(filters: AdminMessageFilters): QueryParams {
  const params: QueryParams = {}

  if (filters.search?.trim()) params.search = filters.search.trim()
  if (filters.status && filters.status !== 'all') params.status = filters.status
  if (filters.date_from) params.date_from = filters.date_from
  if (filters.date_to) params.date_to = filters.date_to
  if (filters.page && filters.page > 1) params.page = filters.page
  if (filters.perPage) params.per_page = filters.perPage

  return params
}

/** Messages de contact paginés et filtrés (`GET /admin/messages`). */
export async function fetchAdminMessages(
  filters: AdminMessageFilters = {},
): Promise<PaginatedResponse<ContactMessage>> {
  return get<PaginatedResponse<ContactMessage>>('/admin/messages', {
    params: buildMessageParams(filters),
  })
}

/** Marque un message comme lu ou non lu. */
export async function setAdminMessageRead(
  id: number,
  isRead: boolean,
): Promise<ApiResponse<ContactMessage>> {
  return patch<ApiResponse<ContactMessage>>(`/admin/messages/${id}/read`, { is_read: isRead })
}

/** Archive ou désarchive un message. */
export async function setAdminMessageArchived(
  id: number,
  archived: boolean,
): Promise<ApiResponse<ContactMessage>> {
  return patch<ApiResponse<ContactMessage>>(`/admin/messages/${id}/archive`, { archived })
}

/** Supprime définitivement un message. */
export async function deleteAdminMessage(id: number): Promise<ApiResponse<null>> {
  return del<ApiResponse<null>>(`/admin/messages/${id}`)
}
