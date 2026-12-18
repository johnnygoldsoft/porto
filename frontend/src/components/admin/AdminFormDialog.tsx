import { Loader2 } from 'lucide-react'
import type { FormEventHandler, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

interface AdminFormDialogProps {
  title: string
  description?: string
  onClose: () => void
  onSubmit: FormEventHandler<HTMLFormElement>
  isPending?: boolean
  submitLabel: string
  pendingLabel?: string
  children: ReactNode
  className?: string
}

/**
 * Dialogue d'administration contenant un formulaire : en-tête, contenu
 * défilant, pied de page avec annulation et validation. Le dialogue reste
 * ouvert pendant l'enregistrement et ne peut pas être fermé à ce moment-là.
 */
export function AdminFormDialog({
  title,
  description,
  onClose,
  onSubmit,
  isPending = false,
  submitLabel,
  pendingLabel = 'Enregistrement…',
  children,
  className,
}: AdminFormDialogProps) {
  return (
    <Dialog
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isPending) {
          onClose()
        }
      }}
    >
      <DialogContent className={cn('max-h-[92vh] overflow-y-auto sm:max-w-xl', className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {children}

          <DialogFooter className="border-t pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Annuler
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              {isPending ? pendingLabel : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
