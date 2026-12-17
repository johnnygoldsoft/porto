import { createContext, useContext } from 'react'

export type Theme = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

/** Doit rester identique à la clé lue par le script d'initialisation d'`index.html`. */
export const THEME_STORAGE_KEY = 'johnnygoldsoft-theme'

export interface ThemeContextValue {
  /** Préférence choisie : `system` (par défaut) ou choix explicite. */
  theme: Theme
  /** Thème réellement appliqué (`light` ou `dark`). */
  resolvedTheme: ResolvedTheme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme doit être utilisé à l’intérieur de <ThemeProvider>.')
  }

  return context
}
