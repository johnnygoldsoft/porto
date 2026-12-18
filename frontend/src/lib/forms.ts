import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { toApiError } from './errors'

/**
 * Recopie les erreurs de validation Laravel (HTTP 422) sur les champs
 * correspondants du formulaire. Renvoie `true` si au moins un champ a été
 * signalé (l'appelant peut alors afficher un message global).
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): boolean {
  const apiError = toApiError(error)

  if (!apiError.isValidationError) {
    return false
  }

  let handled = false

  for (const field of fields) {
    const message = apiError.fieldErrors[field]?.[0]

    if (message) {
      setError(field, { type: 'server', message })
      handled = true
    }
  }

  return handled
}
