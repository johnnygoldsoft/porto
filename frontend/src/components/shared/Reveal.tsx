import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { cn } from '@/lib/utils'

/** Balises autorisées pour le conteneur animé (aucune balise interactive). */
type RevealTag =
  | 'div'
  | 'section'
  | 'article'
  | 'aside'
  | 'header'
  | 'footer'
  | 'nav'
  | 'ul'
  | 'ol'
  | 'li'
  | 'dl'
  | 'figure'
  | 'p'
  | 'span'

type RevealElementProps = HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }

interface RevealProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  as?: RevealTag
  children: ReactNode
  /** Délai d'apparition en millisecondes (pour créer une cascade). */
  delay?: number
  /** Distance verticale parcourue à l'apparition, en pixels (18 par défaut). */
  distance?: number
}

/** Vrai si l'animation doit être ignorée (SSR, navigateur sans observer, mouvement réduit). */
function shouldSkipAnimation(): boolean {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return true
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Révèle son contenu en douceur lorsqu'il entre dans le viewport (une seule fois).
 * - Si `prefers-reduced-motion: reduce` est actif, le contenu est visible immédiatement
 *   et aucun observateur n'est créé (la préférence est aussi surveillée en direct).
 * - Le rendu reste un élément HTML standard (`as`) pour préserver la sémantique
 *   (listes, sections, aside…) sans wrapper superflu.
 * - Les styles sont dans `index.css` (`.reveal` / `[data-revealed="true"]`).
 */
export function Reveal({
  as = 'div',
  children,
  className,
  delay = 0,
  distance,
  style,
  ...props
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  const [revealed, setRevealed] = useState(shouldSkipAnimation)

  useEffect(() => {
    if (revealed) {
      return
    }

    const node = ref.current

    if (!node) {
      return
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.01 },
    )

    const handleMotionPreference = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setRevealed(true)
      }
    }

    observer.observe(node)
    mediaQuery.addEventListener('change', handleMotionPreference)

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener('change', handleMotionPreference)
    }
  }, [revealed])

  const revealStyle = {
    '--reveal-delay': `${delay}ms`,
    ...(distance === undefined ? null : { '--reveal-distance': `${distance}px` }),
    ...style,
  } as CSSProperties

  const Tag = as as unknown as ElementType<RevealElementProps>

  return (
    <Tag
      {...props}
      ref={ref}
      className={cn('reveal', className)}
      data-revealed={revealed ? 'true' : 'false'}
      style={revealStyle}
    >
      {children}
    </Tag>
  )
}
