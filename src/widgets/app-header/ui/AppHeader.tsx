import { LogoutButton } from '@/features/auth/logout-button'
import { useSessionStore } from '@/entities/session'
import { Avatar } from '@/shared/ui/avatar'

type AppHeaderProps = {
  onLogout?: () => void
}

export function AppHeader({ onLogout }: AppHeaderProps) {
  const user = useSessionStore((state) => state.user)

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div className="flex items-baseline gap-3">
        <h1 className="text-sm font-semibold tracking-tight text-slate-900">
          Notification Challenge
        </h1>
        <span className="text-[10px] uppercase tracking-widest text-slate-400">v1</span>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <div className="flex items-center gap-2.5">
            <Avatar name={user.name} />
            <span className="hidden text-sm text-slate-600 sm:inline">{user.name}</span>
          </div>
        )}
        <LogoutButton variant="icon" onSuccess={onLogout} />
      </div>
    </header>
  )
}
