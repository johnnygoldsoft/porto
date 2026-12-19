import { zodResolver } from '@hookform/resolvers/zod'
import { ExternalLink, FileText, Loader2, Save, Trash2 } from 'lucide-react'
import { useEffect, useState, type ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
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
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useAdminProfile, useUpdateProfile } from '@/features/profile/hooks'
import { usePageTitle } from '@/hooks/use-page-title'
import { toApiError } from '@/lib/errors'
import { applyServerErrors } from '@/lib/forms'
import { getInitials, isSafeHttpUrl } from '@/lib/format'
import { optionalUrlSchema } from '@/lib/validation'
import type { Profile } from '@/types/entities'

const MAX_AVATAR_SIZE = 4 * 1024 * 1024
const MAX_CV_SIZE = 5 * 1024 * 1024
const AVATAR_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp']
const CV_EXTENSIONS = ['pdf', 'doc', 'docx']
const TIMEZONE_SUGGESTIONS = [
  'America/Port-au-Prince',
  'America/New_York',
  'Europe/Paris',
  'Africa/Porto-Novo',
  'UTC',
]

const profileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Le nom complet est obligatoire.')
    .max(255, 'Le nom complet ne doit pas dépasser 255 caractères.'),
  professional_name: z
    .string()
    .trim()
    .min(1, 'Le nom professionnel est obligatoire.')
    .max(255, 'Le nom professionnel ne doit pas dépasser 255 caractères.'),
  brand_name: z
    .string()
    .trim()
    .min(1, 'Le nom de la marque est obligatoire.')
    .max(255, 'Le nom de la marque ne doit pas dépasser 255 caractères.'),
  headline: z
    .string()
    .trim()
    .min(1, 'Le titre professionnel est obligatoire.')
    .max(255, 'Le titre professionnel ne doit pas dépasser 255 caractères.'),
  short_bio: z
    .string()
    .trim()
    .min(1, 'La présentation courte est obligatoire.')
    .max(1000, 'La présentation courte ne doit pas dépasser 1 000 caractères.'),
  biography: z
    .string()
    .trim()
    .min(1, 'La biographie est obligatoire.')
    .max(10000, 'La biographie ne doit pas dépasser 10 000 caractères.'),
  location: z
    .string()
    .trim()
    .min(1, 'La localisation est obligatoire.')
    .max(255, 'La localisation ne doit pas dépasser 255 caractères.'),
  timezone: z
    .string()
    .trim()
    .min(1, 'Le fuseau horaire est obligatoire.')
    .max(100, 'Le fuseau horaire ne doit pas dépasser 100 caractères.'),
  email_public: z
    .string()
    .trim()
    .min(1, "L'adresse email publique est obligatoire.")
    .email("L'adresse email publique est invalide.")
    .max(255, "L'adresse email publique ne doit pas dépasser 255 caractères."),
  phone_public: z
    .string()
    .trim()
    .min(1, 'Le téléphone public est obligatoire.')
    .max(50, 'Le téléphone public ne doit pas dépasser 50 caractères.'),
  availability: z
    .string()
    .trim()
    .min(1, 'La disponibilité est obligatoire.')
    .max(255, 'La disponibilité ne doit pas dépasser 255 caractères.'),
  github_url: optionalUrlSchema("L'URL GitHub"),
  linkedin_url: optionalUrlSchema("L'URL LinkedIn"),
  website_url: optionalUrlSchema("L'URL du site web"),
  seo_title: z.string().trim().max(255, 'Le titre SEO ne doit pas dépasser 255 caractères.'),
  seo_description: z
    .string()
    .trim()
    .max(1000, 'La description SEO ne doit pas dépasser 1 000 caractères.'),
})

type ProfileFormValues = z.infer<typeof profileSchema>

const SERVER_FIELDS = [
  'full_name',
  'professional_name',
  'brand_name',
  'headline',
  'short_bio',
  'biography',
  'location',
  'timezone',
  'email_public',
  'phone_public',
  'availability',
  'github_url',
  'linkedin_url',
  'website_url',
  'seo_title',
  'seo_description',
] as const

function toFormValues(profile: Profile | null): ProfileFormValues {
  return {
    full_name: profile?.full_name ?? '',
    professional_name: profile?.professional_name ?? '',
    brand_name: profile?.brand_name ?? '',
    headline: profile?.headline ?? '',
    short_bio: profile?.short_bio ?? '',
    biography: profile?.biography ?? '',
    location: profile?.location ?? '',
    timezone: profile?.timezone ?? '',
    email_public: profile?.email_public ?? '',
    phone_public: profile?.phone_public ?? '',
    availability: profile?.availability ?? '',
    github_url: profile?.github_url ?? '',
    linkedin_url: profile?.linkedin_url ?? '',
    website_url: profile?.website_url ?? '',
    seo_title: profile?.seo_title ?? '',
    seo_description: profile?.seo_description ?? '',
  }
}

function fileExtension(file: File): string {
  const parts = file.name.toLowerCase().split('.')
  return parts.length > 1 ? (parts[parts.length - 1] ?? '') : ''
}

function normalizeFileName(url: string): string {
  try {
    const pathname = new URL(url).pathname
    const segment = pathname.split('/').pop()
    return segment ? decodeURIComponent(segment) : 'CV'
  } catch {
    return 'CV'
  }
}

function ProfileForm({ profile }: { profile: Profile | null }) {
  const updateProfile = useUpdateProfile()

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: toFormValues(profile),
  })

  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarInputKey, setAvatarInputKey] = useState(0)
  const [removeAvatar, setRemoveAvatar] = useState(false)
  const [avatarError, setAvatarError] = useState<string | null>(null)

  const [cvFile, setCvFile] = useState<File | null>(null)
  const [cvInputKey, setCvInputKey] = useState(0)
  const [removeCv, setRemoveCv] = useState(false)
  const [cvError, setCvError] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview)
      }
    }
  }, [avatarPreview])

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setAvatarError(null)

    if (!file) {
      setAvatarFile(null)
      setAvatarPreview(null)
      return
    }

    if (!AVATAR_EXTENSIONS.includes(fileExtension(file))) {
      setAvatarError('Formats acceptés : JPG, PNG ou WebP.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_AVATAR_SIZE) {
      setAvatarError("L'image ne doit pas dépasser 4 Mo.")
      event.target.value = ''
      return
    }

    setAvatarFile(file)
    setRemoveAvatar(false)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleRemoveAvatar = () => {
    setRemoveAvatar(true)
    setAvatarFile(null)
    setAvatarPreview(null)
    setAvatarError(null)
    setAvatarInputKey((key) => key + 1)
  }

  const handleCvChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setCvError(null)

    if (!file) {
      setCvFile(null)
      return
    }

    if (!CV_EXTENSIONS.includes(fileExtension(file))) {
      setCvError('Formats acceptés : PDF, DOC ou DOCX.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_CV_SIZE) {
      setCvError('Le CV ne doit pas dépasser 5 Mo.')
      event.target.value = ''
      return
    }

    setCvFile(file)
    setRemoveCv(false)
  }

  const handleRemoveCv = () => {
    setRemoveCv(true)
    setCvFile(null)
    setCvError(null)
    setCvInputKey((key) => key + 1)
  }

  const onSubmit = (values: ProfileFormValues) => {
    setAvatarError(null)
    setCvError(null)

    const formData = new FormData()

    for (const field of SERVER_FIELDS) {
      formData.append(field, values[field])
    }

    if (avatarFile) {
      formData.append('avatar', avatarFile)
    } else if (removeAvatar) {
      formData.append('remove_avatar', '1')
    }

    if (cvFile) {
      formData.append('cv', cvFile)
    } else if (removeCv) {
      formData.append('remove_cv', '1')
    }

    updateProfile.mutate(formData, {
      onSuccess: (response) => {
        toast.success(response.message)
        form.reset(toFormValues(response.data))
        setAvatarFile(null)
        setAvatarPreview(null)
        setRemoveAvatar(false)
        setAvatarInputKey((key) => key + 1)
        setCvFile(null)
        setRemoveCv(false)
        setCvInputKey((key) => key + 1)
      },
      onError: (error) => {
        const apiError = toApiError(error)

        if (apiError.isValidationError) {
          let handled = applyServerErrors<ProfileFormValues>(error, form.setError, SERVER_FIELDS)

          const avatarMessage = apiError.fieldErrors.avatar?.[0]
          if (avatarMessage) {
            setAvatarError(avatarMessage)
            handled = true
          }

          const cvMessage = apiError.fieldErrors.cv?.[0]
          if (cvMessage) {
            setCvError(cvMessage)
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

  const isPending = updateProfile.isPending
  const shownAvatarUrl = avatarPreview ?? (!removeAvatar && !avatarFile ? profile?.avatar_url : null)
  const existingCvUrl = !removeCv && !cvFile && profile?.cv_url ? profile.cv_url : null

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="enter-stagger space-y-6">
        <Card className="shadow-soft">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle>Identité et présentation</CardTitle>
            <CardDescription>
              Informations affichées sur la page d&apos;accueil, la page À propos et dans les
              métadonnées du site.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-5 sm:px-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom complet</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="professional_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom professionnel</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="brand_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom de la marque</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="availability"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Disponibilité</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex. Disponible pour des missions freelance" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="headline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titre professionnel</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ex. Technicien Informatique et Réseau · Développeur Web et Mobile"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="short_bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Présentation courte</FormLabel>
                  <FormControl>
                    <Textarea rows={4} className="resize-y" {...field} />
                  </FormControl>
                  <FormDescription>
                    Résumé affiché sur la page d&apos;accueil et dans les cartes de présentation.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="biography"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Biographie</FormLabel>
                  <FormControl>
                    <Textarea rows={10} className="min-h-48 resize-y" {...field} />
                  </FormControl>
                  <FormDescription>
                    Texte brut ou Markdown léger : titres avec ## ou ###, listes avec « - ».
                    Le HTML n&apos;est pas interprété.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle>Coordonnées publiques et liens</CardTitle>
            <CardDescription>
              Ces coordonnées et liens sont affichés sur le site public et utilisés par le
              formulaire de contact.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-5 sm:px-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Localisation</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex. Port-au-Prince, Haïti" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fuseau horaire</FormLabel>
                    <FormControl>
                      <Input list="profile-timezone-suggestions" {...field} />
                    </FormControl>
                    <datalist id="profile-timezone-suggestions">
                      {TIMEZONE_SUGGESTIONS.map((timezone) => (
                        <option key={timezone} value={timezone} />
                      ))}
                    </datalist>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="email_public"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email public</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone_public"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Téléphone public</FormLabel>
                    <FormControl>
                      <Input type="tel" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <FormField
                control={form.control}
                name="github_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL GitHub (facultatif)</FormLabel>
                    <FormControl>
                      <Input type="url" placeholder="https://github.com/…" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="linkedin_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL LinkedIn (facultatif)</FormLabel>
                    <FormControl>
                      <Input type="url" placeholder="https://www.linkedin.com/…" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="website_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Site web (facultatif)</FormLabel>
                    <FormControl>
                      <Input type="url" placeholder="https://…" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle>Photo de profil et CV</CardTitle>
            <CardDescription>
              La photo est utilisée dans l&apos;en-tête et la section À propos ; le CV peut être
              téléchargé depuis le site public.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 px-5 sm:px-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <div className="space-y-0.5">
                  <Label htmlFor="profile-avatar">Photo de profil</Label>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG ou WebP — 4 Mo maximum.
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {shownAvatarUrl ? (
                    <img
                      src={shownAvatarUrl}
                      alt="Aperçu de la photo de profil"
                      loading="lazy"
                      decoding="async"
                      className="size-20 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <span className="flex size-20 shrink-0 items-center justify-center rounded-full border border-dashed border-border bg-muted/40 text-lg font-semibold text-muted-foreground">
                      {getInitials(profile?.full_name ?? '')}
                    </span>
                  )}
                  {removeAvatar && profile?.avatar_url && !avatarFile ? (
                    <p className="text-xs text-muted-foreground">
                      La photo sera supprimée à l&apos;enregistrement.
                    </p>
                  ) : null}
                </div>

                <Input
                  key={`avatar-${avatarInputKey}`}
                  id="profile-avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  aria-invalid={avatarError ? true : undefined}
                />

                {avatarError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {avatarError}
                  </p>
                ) : null}

                {profile?.avatar_url && !avatarFile ? (
                  removeAvatar ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRemoveAvatar(false)}
                    >
                      Annuler la suppression de la photo
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveAvatar}
                    >
                      <Trash2 aria-hidden="true" />
                      Retirer la photo
                    </Button>
                  )
                ) : null}
              </div>

              <div className="space-y-3">
                <div className="space-y-0.5">
                  <Label htmlFor="profile-cv">Curriculum vitæ (CV)</Label>
                  <p className="text-xs text-muted-foreground">
                    PDF, DOC ou DOCX — 5 Mo maximum.
                  </p>
                </div>

                {existingCvUrl && isSafeHttpUrl(existingCvUrl) ? (
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/20 px-3 py-2">
                    <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <a
                      href={existingCvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-0 flex-1 truncate text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {normalizeFileName(existingCvUrl)}
                    </a>
                    <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-border px-3 py-3 text-xs text-muted-foreground">
                    {removeCv && profile?.cv_url
                      ? 'Le CV sera supprimé à l’enregistrement.'
                      : 'Aucun CV enregistré pour le moment.'}
                  </p>
                )}

                <Input
                  key={`cv-${cvInputKey}`}
                  id="profile-cv"
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleCvChange}
                  aria-invalid={cvError ? true : undefined}
                />

                {cvFile ? (
                  <p className="text-xs text-muted-foreground">
                    Fichier sélectionné :{' '}
                    <span className="font-medium text-foreground">{cvFile.name}</span>
                  </p>
                ) : null}

                {cvError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {cvError}
                  </p>
                ) : null}

                {profile?.cv_url && !cvFile ? (
                  removeCv ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRemoveCv(false)}
                    >
                      Annuler la suppression du CV
                    </Button>
                  ) : (
                    <Button type="button" variant="outline" size="sm" onClick={handleRemoveCv}>
                      <Trash2 aria-hidden="true" />
                      Retirer le CV
                    </Button>
                  )
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle>Référencement (SEO)</CardTitle>
            <CardDescription>
              Métadonnées spécifiques au profil, utilisées notamment sur la page À propos.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-5 sm:px-6">
            <FormField
              control={form.control}
              name="seo_title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titre SEO (facultatif)</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="seo_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description SEO (facultative)</FormLabel>
                  <FormControl>
                    <Textarea rows={3} className="resize-y" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Save aria-hidden="true" />
            )}
            {isPending ? 'Enregistrement…' : 'Enregistrer le profil'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

export function AdminProfilePage() {
  usePageTitle('Profil — Administration')

  const { data, isPending, isError, error, refetch } = useAdminProfile()

  return (
    <div>
      <AdminPageHeader
        title="Profil"
        description="Identité, présentation, coordonnées publiques, liens sociaux, photo, CV et métadonnées SEO."
      />

      {isError ? (
        <QueryError
          error={error}
          onRetry={() => void refetch()}
          title="Le profil n'a pas pu être chargé"
          className="mb-6"
        />
      ) : null}

      {isPending ? (
        <div className="list-enter space-y-6" aria-busy="true" aria-label="Chargement du profil">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-56 rounded-xl" />
        </div>
      ) : null}

      {!isPending && !isError ? <ProfileForm profile={data ?? null} /> : null}
    </div>
  )
}
