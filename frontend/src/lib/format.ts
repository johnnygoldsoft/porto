/** Initiales (1 ou 2 lettres) pour un avatar à partir d'un nom. */
export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0)

  if (parts.length === 0) {
    return '?'
  }

  const firstLetter = parts[0]?.charAt(0) ?? ''
  const lastLetter = parts.length > 1 ? (parts[parts.length - 1]?.charAt(0) ?? '') : ''

  return `${firstLetter}${lastLetter}`.toUpperCase()
}

/** Construit un lien WhatsApp à partir d'un numéro international (chiffres seuls). */
export function buildWhatsAppUrl(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')

  return digits.length >= 8 ? `https://wa.me/${digits}` : null
}

const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/**
 * Formate une date d'API (`YYYY-MM-DD`, `YYYY-MM` ou `YYYY`) en « nov. 2025 »
 * ou « 2022 ». Une valeur libre non reconnue est renvoyée telle quelle.
 */
export function formatPeriodDate(value: string | null | undefined): string | null {
  if (!value) {
    return null
  }

  const trimmed = value.trim()

  if (trimmed === '') {
    return null
  }

  const match = /^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?$/.exec(trimmed)

  if (!match) {
    return trimmed
  }

  const year = Number(match[1])
  const month = match[2] ? Number(match[2]) : null

  if (!month || month < 1 || month > 12) {
    return String(year)
  }

  // Date construite en UTC pour éviter tout décalage de mois selon le fuseau.
  return MONTH_YEAR_FORMATTER.format(new Date(Date.UTC(year, month - 1, 1)))
}

/**
 * Période lisible pour une expérience ou une formation :
 * « sept. 2020 – aujourd'hui », « sept. 2020 – juil. 2023 » ou « 2022 ».
 */
export function formatPeriod(
  start: string | null | undefined,
  end: string | null | undefined,
  isCurrent = false,
): string {
  const startLabel = formatPeriodDate(start)
  const endLabel = isCurrent ? "aujourd'hui" : formatPeriodDate(end)

  if (startLabel && endLabel) {
    return `${startLabel} – ${endLabel}`
  }

  if (startLabel) {
    return isCurrent ? `${startLabel} – aujourd'hui` : startLabel
  }

  if (endLabel) {
    return isCurrent ? 'En cours' : `Jusqu'en ${endLabel}`
  }

  return ''
}

/** Date longue (« 17 décembre 2026 ») à partir d'un horodatage ISO complet. */
export function formatLongDate(value: string | null | undefined): string | null {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return LONG_DATE_FORMATTER.format(date)
}

/** Date et heure courtes (« 17 déc. 2026, 14:05 ») à partir d'un horodatage ISO. */
export function formatDateTime(value: string | null | undefined): string | null {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return DATE_TIME_FORMATTER.format(date)
}

/** Identifiant d'ancre sûr à partir d'un libellé (« Web & Mobile » → « web-mobile »). */
export function slugify(value: string): string {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return slug.length > 0 ? slug : 'section'
}

/** Vrai si la chaîne est une URL HTTP(S) absolue (liens externes sûrs). */
export function isSafeHttpUrl(value: string | null | undefined): value is string {
  if (!value) {
    return false
  }

  try {
    const url = new URL(value)

    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
