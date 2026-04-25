import { LogOut } from 'lucide-react'

import { Button } from '@/shared/ui/button'
import { toast } from '@/shared/ui/toaster'

import { useLogoutMutation } from '../model/use-logout-mutation'

type LogoutButtonProps = {
  onSuccess?: () => void
  variant?: 'default' | 'icon'
}

export function LogoutButton({ onSuccess, variant = 'default' }: LogoutButtonProps) {
  const mutation = useLogoutMutation()

  const handleClick = async () => {
    try {
      await mutation.mutateAsync()
      toast.success('Sesión cerrada')
      onSuccess?.()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al cerrar sesión'
      toast.error(message)
    }
  }

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={mutation.isPending}
        aria-label="Cerrar sesión"
        className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-50"
      >
        <LogOut className="h-4 w-4" />
      </button>
    )
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} disabled={mutation.isPending}>
      {mutation.isPending ? 'Saliendo…' : 'Cerrar sesión'}
    </Button>
  )
}
