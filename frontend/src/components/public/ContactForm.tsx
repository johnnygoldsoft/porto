import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck, Loader2, Send } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useSendContactMessage } from '@/features/contact/hooks'
import { toApiError } from '@/lib/errors'
import type { ContactPayload } from '@/types/entities'

/** Règles alignées sur `StoreContactRequest` côté API (validation doublée). */
const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Le nom doit contenir au moins 2 caractères.')
    .max(100, 'Le nom ne doit pas dépasser 100 caractères.'),
  email: z
    .string()
    .trim()
    .min(1, "L'adresse email est obligatoire.")
    .email("L'adresse email est invalide.")
    .max(255, "L'adresse email ne doit pas dépasser 255 caractères."),
  subject: z
    .string()
    .trim()
    .min(2, 'Le sujet doit contenir au moins 2 caractères.')
    .max(150, 'Le sujet ne doit pas dépasser 150 caractères.'),
  message: z
    .string()
    .trim()
    .min(10, 'Le message doit contenir au moins 10 caractères.')
    .max(5000, 'Le message ne doit pas dépasser 5 000 caractères.'),
  // Honeypot anti-spam : ce champ doit rester vide pour un humain.
  website: z.string().optional(),
})

type ContactFormValues = z.infer<typeof contactSchema>

const MESSAGE_MAX_LENGTH = 5000
const SERVER_FIELDS = ['name', 'email', 'subject', 'message'] as const

/** Formulaire de contact public : validation zod, honeypot et gestion des erreurs API. */
export function ContactForm() {
  const sendMessage = useSendContactMessage()
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '', website: '' },
  })

  const messageValue = useWatch({ control: form.control, name: 'message' })
  const messageLength = (messageValue ?? '').length

  const onSubmit = (values: ContactFormValues) => {
    setSuccessMessage(null)

    const payload: ContactPayload = {
      name: values.name,
      email: values.email,
      subject: values.subject,
      message: values.message,
      website: values.website ?? '',
    }

    sendMessage.mutate(payload, {
      onSuccess: (message) => {
        setSuccessMessage(message)
        form.reset()
        toast.success('Message envoyé.')
      },
      onError: (error) => {
        const requestError = toApiError(error)

        if (requestError.isValidationError) {
          let handled = false

          for (const field of SERVER_FIELDS) {
            const fieldMessage = requestError.fieldErrors[field]?.[0]

            if (fieldMessage) {
              form.setError(field, { type: 'server', message: fieldMessage })
              handled = true
            }
          }

          if (handled) {
            toast.error('Veuillez corriger les champs signalés.')
            return
          }
        }

        toast.error(requestError.message)
      },
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
        {successMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="animate-enter-up flex items-start gap-3 rounded-lg border border-success/30 bg-success/10 p-4 text-sm text-foreground"
          >
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
            <p>{successMessage}</p>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nom complet</FormLabel>
                <FormControl>
                  <Input autoComplete="name" placeholder="Votre nom" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Adresse email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder="vous@exemple.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="subject"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sujet</FormLabel>
              <FormControl>
                <Input placeholder="Ex. Création d'un site vitrine" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Message</FormLabel>
              <FormControl>
                <Textarea
                  rows={7}
                  placeholder="Décrivez votre projet, vos besoins ou votre question…"
                  className="min-h-36 resize-y"
                  {...field}
                />
              </FormControl>
              <div className="flex items-start justify-between gap-3">
                <FormMessage />
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                  {messageLength} / {MESSAGE_MAX_LENGTH.toLocaleString('fr-FR')} caractères
                </span>
              </div>
            </FormItem>
          )}
        />

        {/* Honeypot anti-spam : invisible et non focalisable pour un humain. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="contact-website">Ne pas remplir ce champ</label>
          <Input
            id="contact-website"
            tabIndex={-1}
            autoComplete="off"
            {...form.register('website')}
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Vos coordonnées servent uniquement à vous répondre et ne sont jamais publiées.
          </p>
          <Button type="submit" size="lg" disabled={sendMessage.isPending} className="shrink-0">
            {sendMessage.isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Envoi en cours…
              </>
            ) : (
              <>
                <Send aria-hidden="true" />
                Envoyer le message
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}
