import { useState, type ReactNode } from 'react'
import { Plus } from 'lucide-react'

import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'

import { SendMessageForm } from './SendMessageForm'

type SendMessageDialogProps = {
  trigger?: ReactNode
}

export function SendMessageDialog({ trigger }: SendMessageDialogProps = {}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="primary" size="sm" className="gap-1.5">
            <Plus className="h-4 w-4" />
            Nuevo mensaje
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enviar un mensaje</DialogTitle>
          <DialogDescription>
            Se despacha a todos los usuarios suscritos a la categoría, por los canales que cada uno
            prefiere. El worker procesa cada notificación de forma independiente.
          </DialogDescription>
        </DialogHeader>
        <SendMessageForm onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
