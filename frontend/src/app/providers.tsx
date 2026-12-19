import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { FaviconSync } from '@/components/shared/FaviconSync'
import { ThemeProvider } from '@/components/shared/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { queryClient } from '@/services/query-client'

interface AppProvidersProps {
  children: ReactNode
}

/**
 * Providers globaux : thème (clair/sombre), cache TanStack Query, tooltips et
 * notifications. Le client HTTP gère lui-même le cookie CSRF avant mutation.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider delayDuration={200}>
          {children}
          <FaviconSync />
          <Toaster position="top-right" richColors closeButton />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
