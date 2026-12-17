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
