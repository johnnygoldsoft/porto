import { zodResolver } from '@hookform/resolvers/zod'
import { Image as ImageIcon, Save, Trash2, Upload } from 'lucide-react'
import { useEffect, useState, type ChangeEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { QueryError } from '@/components/feedback/QueryError'
import { AdminPageHeader } from '@/components/shared/AdminPageHeader'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { SectionKey } from '@/features/settings/api'
import { useAdminSettings, useToggleSection, useUpdateSettings } from '@/features/settings/hooks'
import { usePageTitle } from '@/hooks/use-page-title'
import { toApiError } from '@/lib/errors'
import { applyServerErrors } from '@/lib/forms'
import type { SiteSettings } from '@/types/entities'

const MAX_LOGO_SIZE = 2 * 1024 * 1024
const MAX_FAVICON_SIZE = 512 * 1024
const LOGO_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'svg']
const FAVICON_EXTENSIONS = ['ico', 'png', 'svg', 'jpg', 'jpeg', 'webp']
const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/

const SECTION_ITEMS: Array<{ key: SectionKey; label: string; description: string }> = [
  {
    key: 'about',
    label: 'À propos',
    description: 'Biographie, présentation et informations personnelles.',
  },
  {
    key: 'skills',
    label: 'Compétences',
    description: 'Compétences regroupées par catégorie.',
  },
  {
    key: 'experiences',
    label: 'Expériences',
    description: 'Parcours professionnel et missions.',
  },
  {
    key: 'educations',
    label: 'Formations et certifications',
    description: 'Diplômes, formations et certifications.',
  },
  {
    key: 'projects',
    label: 'Projets',
    description: 'Réalisations publiées et études de cas.',
  },
  {
    key: 'services',
    label: 'Services',
    description: 'Services proposés et modalités de collaboration.',
  },
  {
    key: 'contact',
    label: 'Contact',
    description: 'Formulaire de contact et coordonnées publiques.',
  },
]

const settingsSchema = z.object({
  site_name: z
    .string()
    .trim()
    .min(1, 'Le nom du site est obligatoire.')
    .max(100, 'Le nom du site ne doit pas dépasser 100 caractères.'),
  accent_color: z
    .string()
    .trim()
    .regex(HEX_COLOR_PATTERN, "La couleur d'accent doit être au format hexadécimal (#RRGGBB)."),
  seo_global_title: z
    .string()
    .trim()
    .min(1, 'Le titre SEO global est obligatoire.')
    .max(255, 'Le titre SEO global ne doit pas dépasser 255 caractères.'),
  seo_global_description: z
    .string()
    .trim()
    .min(1, 'La description SEO globale est obligatoire.')
    .max(1000, 'La description SEO globale ne doit pas dépasser 1 000 caractères.'),
  footer_text: z
    .string()
    .trim()
    .min(1, 'Le texte du pied de page est obligatoire.')
    .max(500, 'Le texte du pied de page ne doit pas dépasser 500 caractères.'),
})

type SettingsFormValues = z.infer<typeof settingsSchema>

const SETTINGS_SERVER_FIELDS = [
  'site_name',
  'accent_color',
  'seo_global_title',
  'seo_global_description',
  'footer_text',
] as const

function toFormValues(settings: SiteSettings): SettingsFormValues {
  return {
    site_name: settings.site_name,
    accent_color: settings.accent_color,
    seo_global_title: settings.seo_global_title,
    seo_global_description: settings.seo_global_description,
    footer_text: settings.footer_text,
  }
}

function fileExtension(file: File): string {
  const parts = file.name.toLowerCase().split('.')
  return parts.length > 1 ? (parts[parts.length - 1] ?? '') : ''
}

function validateFile(
  file: File,
  extensions: string[],
  maxSize: number,
  label: string,
): string | null {
  if (!extensions.includes(fileExtension(file))) {
    return `Format non accepté pour ${label.toLowerCase()}. Formats autorisés : ${extensions.join(', ')}.`
  }

  if (file.size > maxSize) {
    return `${label} ne doit pas dépasser ${Math.round(maxSize / (1024 * 1024))} Mo.`
  }

  return null
}

function SettingsForm({ settings }: { settings: SiteSettings }) {
  const updateSettings = useUpdateSettings()

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: toFormValues(settings),
  })

  const accentColor = useWatch({ control: form.control, name: 'accent_color' })
  const pickerColor = HEX_COLOR_PATTERN.test(accentColor) ? accentColor : '#4f46e5'

  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [logoInputKey, setLogoInputKey] = useState(0)
  const [removeLogo, setRemoveLogo] = useState(false)
  const [logoError, setLogoError] = useState<string | null>(null)

  const [faviconFile, setFaviconFile] = useState<File | null>(null)
  const [faviconPreview, setFaviconPreview] = useState<string | null>(null)
  const [faviconInputKey, setFaviconInputKey] = useState(0)
  const [removeFavicon, setRemoveFavicon] = useState(false)
  const [faviconError, setFaviconError] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview)
      }
    }
  }, [logoPreview])

  useEffect(() => {
    return () => {
      if (faviconPreview) {
        URL.revokeObjectURL(faviconPreview)
      }
    }
  }, [faviconPreview])

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setLogoError(null)

    if (!file) {
      setLogoFile(null)
      setLogoPreview(null)
      return
    }

    const validationError = validateFile(file, LOGO_EXTENSIONS, MAX_LOGO_SIZE, 'Le logo')
    if (validationError) {
      setLogoError(validationError)
      event.target.value = ''
      setLogoFile(null)
      setLogoPreview(null)
      return
    }

    setLogoFile(file)
    setRemoveLogo(false)
    setLogoPreview(URL.createObjectURL(file))
  }

  const handleRemoveLogo = () => {
    setRemoveLogo(true)
    setLogoFile(null)
    setLogoPreview(null)
    setLogoError(null)
    setLogoInputKey((key) => key + 1)
  }

  const handleFaviconChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setFaviconError(null)

    if (!file) {
      setFaviconFile(null)
      setFaviconPreview(null)
      return
    }

    const validationError = validateFile(
      file,
      FAVICON_EXTENSIONS,
      MAX_FAVICON_SIZE,
      'Le favicon',
    )
    if (validationError) {
      setFaviconError(validationError)
      event.target.value = ''
      setFaviconFile(null)
      setFaviconPreview(null)
      return
    }

    setFaviconFile(file)
    setRemoveFavicon(false)
    setFaviconPreview(URL.createObjectURL(file))
  }

  const handleRemoveFavicon = () => {
    setRemoveFavicon(true)
    setFaviconFile(null)
    setFaviconPreview(null)
    setFaviconError(null)
    setFaviconInputKey((key) => key + 1)
  }

  const onSubmit = (values: SettingsFormValues) => {
    setLogoError(null)
    setFaviconError(null)

    const formData = new FormData()
    formData.append('site_name', values.site_name)
    formData.append('accent_color', values.accent_color)
    formData.append('seo_global_title', values.seo_global_title)
    formData.append('seo_global_description', values.seo_global_description)
    formData.append('footer_text', values.footer_text)

    if (logoFile) {
      formData.append('logo', logoFile)
    } else if (removeLogo) {
      formData.append('remove_logo', '1')
    }

    if (faviconFile) {
      formData.append('favicon', faviconFile)
    } else if (removeFavicon) {
      formData.append('remove_favicon', '1')
    }

    updateSettings.mutate(formData, {
      onSuccess: (response) => {
        toast.success(response.message)
        form.reset(toFormValues(response.data))
        setLogoFile(null)
        setLogoPreview(null)
        setRemoveLogo(false)
        setLogoInputKey((key) => key + 1)
        setFaviconFile(null)
        setFaviconPreview(null)
        setRemoveFavicon(false)
        setFaviconInputKey((key) => key + 1)
      },
      onError: (error) => {
        const apiError = toApiError(error)

        if (apiError.isValidationError) {
          let handled = applyServerErrors<SettingsFormValues>(
            error,
            form.setError,
            SETTINGS_SERVER_FIELDS,
          )

          const logoMessage = apiError.fieldErrors.logo?.[0]
          if (logoMessage) {
            setLogoError(logoMessage)
            handled = true
          }

          const faviconMessage = apiError.fieldErrors.favicon?.[0]
          if (faviconMessage) {
            setFaviconError(faviconMessage)
            handled = true
          }

          if (handled) {
            toast.error('Veuillez corriger les champs signalés.')
            return
          }
        }

        toast.error(apiError.message)
      },
    })
  }

  const existingLogoUrl = !removeLogo && !logoFile ? settings.logo_url : null
  const shownLogoUrl = logoPreview ?? existingLogoUrl
  const existingFaviconUrl = !removeFavicon && !faviconFile ? settings.favicon_url : null
  const shownFaviconUrl = faviconPreview ?? existingFaviconUrl
  const isPending = updateSettings.isPending

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="enter-stagger space-y-6">
        <Card className="shadow-soft">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle>Identité du site</CardTitle>
            <CardDescription>
              Nom affiché dans l&apos;administration et sur le site public, ainsi que le texte du
              pied de page.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-5 sm:px-6">
            <FormField
              control={form.control}
              name="site_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nom du site</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex. JohnnyGoldSoft" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="footer_text"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Texte du pied de page</FormLabel>
                  <FormControl>
                    <Textarea rows={3} className="resize-y" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle>Identité visuelle</CardTitle>
            <CardDescription>
              Logo, favicon et couleur d&apos;accent utilisés sur le site public.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 px-5 sm:px-6">
            <FormField
              control={form.control}
              name="accent_color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Couleur d&apos;accent</FormLabel>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="color"
                      value={pickerColor}
                      onChange={(event) => field.onChange(event.target.value.toUpperCase())}
                      aria-label="Sélecteur de couleur d'accent"
                      className="h-9 w-12 cursor-pointer rounded-md border border-input bg-transparent p-1"
                    />
                    <FormControl>
                      <Input
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                        placeholder="#4F46E5"
                        maxLength={7}
                        className="w-36 font-mono"
                      />
                    </FormControl>
                    <span
                      className="inline-flex h-8 items-center rounded-md border border-border px-3 text-xs font-medium"
                      style={{ backgroundColor: pickerColor, color: '#ffffff' }}
                    >
                      Aperçu
                    </span>
                  </div>
                  <FormDescription>
                    Format hexadécimal à six chiffres, par exemple #4F46E5.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <div className="space-y-0.5">
                  <Label htmlFor="settings-logo">Logo</Label>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG, WebP ou SVG — 2 Mo maximum.
                  </p>
                </div>

                <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 p-3">
                  {shownLogoUrl ? (
                    <img
                      src={shownLogoUrl}
                      alt="Aperçu du logo"
                      loading="lazy"
                      decoding="async"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                      <ImageIcon className="size-5" aria-hidden="true" />
                      {removeLogo ? 'Logo retiré à l’enregistrement' : 'Aucun logo'}
                    </span>
                  )}
                </div>

                <Input
                  key={`logo-${logoInputKey}`}
                  id="settings-logo"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.svg,image/jpeg,image/png,image/webp,image/svg+xml"
                  onChange={handleLogoChange}
                  aria-invalid={logoError ? true : undefined}
                />

                {logoError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {logoError}
                  </p>
                ) : null}

                {settings.logo_url && !logoFile ? (
                  removeLogo ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRemoveLogo(false)}
                    >
                      Annuler la suppression du logo
                    </Button>
                  ) : (
                    <Button type="button" variant="outline" size="sm" onClick={handleRemoveLogo}>
                      <Trash2 aria-hidden="true" />
                      Retirer le logo
                    </Button>
                  )
                ) : null}
              </div>

              <div className="space-y-3">
                <div className="space-y-0.5">
                  <Label htmlFor="settings-favicon">Favicon</Label>
                  <p className="text-xs text-muted-foreground">
                    ICO, PNG, SVG, JPG ou WebP — 512 Ko maximum.
                  </p>
                </div>

                <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 p-3">
                  {shownFaviconUrl ? (
                    <img
                      src={shownFaviconUrl}
                      alt="Aperçu du favicon"
                      loading="lazy"
                      decoding="async"
                      className="size-10 rounded-md object-contain"
                    />
                  ) : (
                    <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                      <Upload className="size-5" aria-hidden="true" />
                      {removeFavicon ? 'Favicon retiré à l’enregistrement' : 'Aucun favicon'}
                    </span>
                  )}
                </div>

                <Input
                  key={`favicon-${faviconInputKey}`}
                  id="settings-favicon"
                  type="file"
                  accept=".ico,.png,.svg,.jpg,.jpeg,.webp,image/x-icon,image/png,image/svg+xml,image/jpeg,image/webp"
                  onChange={handleFaviconChange}
                  aria-invalid={faviconError ? true : undefined}
                />

                {faviconError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {faviconError}
                  </p>
                ) : null}

                {settings.favicon_url && !faviconFile ? (
                  removeFavicon ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRemoveFavicon(false)}
                    >
                      Annuler la suppression du favicon
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveFavicon}
                    >
                      <Trash2 aria-hidden="true" />
                      Retirer le favicon
                    </Button>
                  )
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle>Référencement global (SEO)</CardTitle>
            <CardDescription>
              Titre et description par défaut utilisés par les moteurs de recherche et les réseaux
              sociaux.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-5 sm:px-6">
            <FormField
              control={form.control}
              name="seo_global_title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titre SEO global</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex. JohnnyGoldSoft — Développeur Full-Stack" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="seo_global_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description SEO globale</FormLabel>
                  <FormControl>
                    <Textarea rows={4} className="resize-y" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            <Save aria-hidden="true" />
            {isPending ? 'Enregistrement…' : 'Enregistrer les paramètres'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

function SectionsPanel({ settings }: { settings: SiteSettings }) {
  const toggleSection = useToggleSection()

  const handleToggle = (section: SectionKey, enabled: boolean, label: string) => {
    toggleSection.mutate(
      { section, enabled },
      {
        onSuccess: () => {
          toast.success(`Section « ${label} » ${enabled ? 'activée' : 'désactivée'}.`)
        },
        onError: (error) => {
          toast.error(toApiError(error).message)
        },
      },
    )
  }

  return (
    <Card className="shadow-soft xl:sticky xl:top-24">
      <CardHeader className="px-5 sm:px-6">
        <CardTitle>Sections du site</CardTitle>
        <CardDescription>
          Activez ou masquez chaque section du site public. Les modifications sont appliquées
          immédiatement.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-5 sm:px-6">
        <ul className="list-enter divide-y divide-border">
          {SECTION_ITEMS.map((item) => {
            const enabled = settings.sections_enabled[item.key]
            const isPending =
              toggleSection.isPending && toggleSection.variables?.section === item.key

            return (
              <li
                key={item.key}
                className="flex items-start justify-between gap-4 rounded-md px-2 py-3 transition-colors duration-200 first:pt-2 last:pb-2 hover:bg-muted/30"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <Switch
                  checked={enabled}
                  onCheckedChange={(checked) => handleToggle(item.key, checked, item.label)}
                  disabled={isPending}
                  aria-label={`${enabled ? 'Désactiver' : 'Activer'} la section ${item.label}`}
                />
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

export function AdminSettingsPage() {
  usePageTitle('Paramètres — Administration')

  const { data, isPending, isError, error, refetch } = useAdminSettings()

  return (
    <div>
      <AdminPageHeader
        title="Paramètres"
        description="Nom du site, identité visuelle, référencement global, sections activées et pied de page."
      />

      {isError ? (
        <QueryError
          error={error}
          onRetry={() => void refetch()}
          title="Les paramètres n'ont pas pu être chargés"
          className="mb-6"
        />
      ) : null}

      {isPending ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3" aria-busy="true" aria-label="Chargement des paramètres">
          <div className="list-enter space-y-6 xl:col-span-2">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-56 rounded-xl" />
          </div>
          <Skeleton className="h-96 rounded-xl" />
        </div>
      ) : null}

      {data ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <SettingsForm settings={data} />
          </div>
          <div>
            <SectionsPanel settings={data} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
