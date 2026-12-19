import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/components/shared/theme-context'
import { Button } from '@/components/ui/button'

/** Bascule entre les thèmes clair et sombre. */
export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const label = isDark ? 'Passer au thème clair' : 'Passer au thème sombre'

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
    >
      {/* La clé change à chaque bascule pour rejouer la petite rotation de l'icône. */}
      <span key={isDark ? 'sun' : 'moon'} className="animate-icon-swap inline-flex" aria-hidden="true">
        {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      </span>
    </Button>
  )
}
