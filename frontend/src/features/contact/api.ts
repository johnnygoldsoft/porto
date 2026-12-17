import { post } from '@/services/api'
import type { ApiResponse } from '@/types/api'
import type { ContactPayload } from '@/types/entities'

/** Envoie un message de contact (`POST /contact`). */
export async function sendContactMessage(payload: ContactPayload): Promise<string> {
  const response = await post<ApiResponse<null>>('/contact', payload)
  return response.message
}
