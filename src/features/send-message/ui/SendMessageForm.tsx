import { useForm } from '@tanstack/react-form'

import { CATEGORIES, CATEGORY_LABELS, type Category } from '@/entities/category'
import { HttpError } from '@/shared/api'
import { Button } from '@/shared/ui/button'
import { Label } from '@/shared/ui/label'
import { Select } from '@/shared/ui/select'
import { Textarea } from '@/shared/ui/textarea'
import { toast } from '@/shared/ui/toaster'

import { useSendMessageMutation } from '../model/use-send-message-mutation'

const MAX_BODY = 10_000

const categoryOptions = CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] }))

type SendMessageFormProps = {
  onSuccess?: () => void
}

export function SendMessageForm({ onSuccess }: SendMessageFormProps = {}) {
  const mutation = useSendMessageMutation()

  const form = useForm({
    defaultValues: {
      category: '' as Category | '',
      body: '',
    },
    onSubmit: async ({ value, formApi }) => {
      if (!value.category) return
      try {
        const response = await mutation.mutateAsync({
          category: value.category as Category,
          body: value.body,
        })
        const meta = response.meta
        toast.success(
          meta
            ? `Mensaje encolado — ${meta.dispatched} notificación(es) para ${meta.subscribers} usuario(s)`
            : 'Mensaje encolado',
        )
        formApi.reset()
        onSuccess?.()
      } catch (error) {
        if (error instanceof HttpError) {
          toast.error(error.primaryMessage || 'No se pudo enviar')
          return
        }
        const message = error instanceof Error ? error.message : 'Error inesperado'
        toast.error(message)
      }
    },
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void form.handleSubmit()
      }}
      className="flex flex-col gap-4"
      noValidate
    >
      <form.Field
        name="category"
        validators={{
          onChange: ({ value }) => (value ? undefined : 'Elegí una categoría'),
        }}
      >
        {(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor={field.name}>Categoría</Label>
            <Select
              id={field.name}
              name={field.name}
              placeholder="Seleccioná una categoría"
              options={categoryOptions}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value as Category)}
              aria-invalid={field.state.meta.errors.length > 0}
            />
            {field.state.meta.errors.length > 0 && (
              <p role="alert" className="text-xs text-red-600">
                {String(field.state.meta.errors[0])}
              </p>
            )}
          </div>
        )}
      </form.Field>

      <form.Field
        name="body"
        validators={{
          onChange: ({ value }) => {
            if (!value || value.trim().length === 0) return 'El mensaje no puede estar vacío'
            if (value.length > MAX_BODY) return `Máximo ${MAX_BODY} caracteres`
            return undefined
          },
        }}
      >
        {(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor={field.name}>Mensaje</Label>
            <Textarea
              id={field.name}
              name={field.name}
              rows={5}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              aria-invalid={field.state.meta.errors.length > 0}
              placeholder="Escribí el contenido del mensaje…"
            />
            {field.state.meta.errors.length > 0 && (
              <p role="alert" className="text-xs text-red-600">
                {String(field.state.meta.errors[0])}
              </p>
            )}
          </div>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
        {([canSubmit, isSubmitting]) => (
          <Button
            type="submit"
            variant="primary"
            disabled={!canSubmit || isSubmitting || mutation.isPending}
          >
            {isSubmitting || mutation.isPending ? 'Enviando…' : 'Enviar mensaje'}
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}
