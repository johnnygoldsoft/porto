import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Eye, EyeOff, Loader2, LogIn } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { PageLoader } from '@/components/feedback/PageLoader'
import { BrandMark } from '@/components/shared/BrandMark'
import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useCurrentUser, useLogin } from '@/features/auth/hooks'
import { usePortfolio } from '@/features/portfolio/hooks'
import { useNoindex } from '@/hooks/use-page-meta'
import { usePageTitle } from '@/hooks/use-page-title'
import { FALLBACK_SITE_NAME } from '@/lib/constants'
import { toApiError } from '@/lib/errors'

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "L'adresse email est obligatoire.")
    .email("L'adresse email est invalide."),
  password: z.string().min(1, 'Le mot de passe est obligatoire.'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  usePageTitle('Connexion — Administration')
  useNoindex()

  const { data: user, isPending: isSessionPending } = useCurrentUser()
  const { data: portfolio } = usePortfolio()
  const login = useLogin()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)

  const siteName = portfolio?.settings.site_name ?? FALLBACK_SITE_NAME

  const state = location.state as { from?: unknown } | null
  const redirectTo =
    typeof state?.from === 'string' && state.from.startsWith('/admin') && state.from !== '/admin/connexion'
      ? state.from
      : '/admin'

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  if (isSessionPending) {
    return <PageLoader label="Vérification de la session…" />
  }

  if (user?.role === 'admin') {
    return <Navigate to={redirectTo} replace />
  }

  const apiError = login.error ? toApiError(login.error) : null
  const hasFieldErrors = apiError ? Object.keys(apiError.fieldErrors).length > 0 : false

  const onSubmit = (values: LoginFormValues) => {
    login.mutate(values, {
      onSuccess: () => {
        toast.success('Connexion réussie.')
        navigate(redirectTo, { replace: true })
      },
      onError: (error) => {
        const requestError = toApiError(error)

        if (requestError.isValidationError) {
          let handled = false

          for (const field of ['email', 'password'] as const) {
            const message = requestError.fieldErrors[field]?.[0]
            if (message) {
              form.setError(field, { type: 'server', message })
              handled = true
            }
          }

          if (handled) {
            return
          }
        }

        toast.error(requestError.message)
      },
    })
  }

  return (
    <div className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-background px-4 py-12">
      {/* Halos décoratifs animés en arrière-plan (figés si mouvement réduit). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="ambient-orb absolute -top-32 right-[-10%] size-[26rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="ambient-orb absolute -bottom-36 left-[-12%] size-[22rem] rounded-full bg-accent-foreground/[0.08] blur-3xl [animation-delay:-6s] [animation-duration:22s]" />
      </div>

      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md space-y-8">
        <div className="enter-stagger flex flex-col items-center gap-3 text-center">
          <BrandMark
            name={siteName}
            logoUrl={portfolio?.settings.logo_url}
            className="size-11 rounded-xl text-base"
          />
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{siteName}</p>
            <h1 className="text-2xl font-semibold tracking-tight">Connexion à l&apos;administration</h1>
            <p className="text-sm text-muted-foreground">
              Saisissez vos identifiants pour gérer le contenu du portfolio.
            </p>
          </div>
        </div>

        <Card className="animate-scale-in shadow-soft" style={{ animationDelay: '120ms' }}>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Adresse email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          autoComplete="email"
                          placeholder="vous@exemple.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mot de passe</FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Input
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            placeholder="Votre mot de passe"
                            className="pr-11"
                            {...field}
                          />
                        </FormControl>
                        <button
                          type="button"
                          onClick={() => setShowPassword((visible) => !visible)}
                          aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span
                            key={showPassword ? 'hide' : 'show'}
                            className="animate-icon-swap inline-flex"
                            aria-hidden="true"
                          >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          </span>
                        </button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {apiError && !hasFieldErrors ? (
                  <p
                    role="alert"
                    className="animate-enter-fade rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                  >
                    {apiError.message}
                  </p>
                ) : null}

                <Button type="submit" className="w-full" disabled={login.isPending}>
                  {login.isPending ? (
                    <>
                      <Loader2 className="animate-spin" aria-hidden="true" />
                      Connexion…
                    </>
                  ) : (
                    <>
                      <LogIn aria-hidden="true" />
                      Se connecter
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="animate-enter-up text-center" style={{ animationDelay: '200ms' }}>
          <Button asChild variant="link" size="sm">
            <Link to="/">
              <ArrowLeft aria-hidden="true" />
              Retour au site
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
