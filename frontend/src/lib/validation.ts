import { z } from 'zod'

/** Ordre d'affichage positif saisi comme chaîne dans un champ numérique. */
export const sortOrderSchema = z
  .string()
  .trim()
  .regex(/^\d*$/, "L'ordre d'affichage doit être un nombre entier positif.")
  .refine(
    (value) => value === '' || (Number(value) >= 0 && Number(value) <= 999999),
    "L'ordre d'affichage doit être compris entre 0 et 999 999.",
  )

/** Convertit la valeur du champ d'ordre en entier accepté par l'API (0 par défaut). */
export function parseSortOrder(value: string): number {
  const trimmed = value.trim()

  return trimmed === '' ? 0 : Number(trimmed)
}

/** Champ URL facultatif : vide ou URL valide (http(s) ou mailto selon l'usage). */
export function optionalUrlSchema(label: string, max = 255) {
  return z
    .string()
    .trim()
    .max(max, `${label} ne doit pas dépasser ${max} caractères.`)
    .refine(
      (value) => value === '' || z.string().url().safeParse(value).success,
      `${label} doit être une URL valide (http:// ou https://).`,
    )
}

/** Convertit une chaîne facultative en `null` si elle est vide. */
export function emptyToNull(value: string | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null
  }

  const trimmed = value.trim()

  return trimmed === '' ? null : trimmed
}
