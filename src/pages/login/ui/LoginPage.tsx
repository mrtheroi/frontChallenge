import { Bell } from 'lucide-react'

import { LoginForm } from '@/features/auth/login-form'

type LoginPageProps = {
  onLoginSuccess?: () => void
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50/40 px-4">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Brand mark */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/30">
            <Bell className="h-6 w-6 text-white" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
            Notification Challenge
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Iniciá sesión para despachar notificaciones
          </p>
        </div>

        {/* Card with glass effect */}
        <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-xl shadow-slate-900/[0.04] backdrop-blur-sm">
          <LoginForm onSuccess={onLoginSuccess} />
        </div>

        {/* Tip card */}
        <div className="mt-4 rounded-xl border border-slate-200/60 bg-white/40 p-3 backdrop-blur-sm">
          <p className="text-xs leading-relaxed text-slate-500">
            <span className="font-medium text-slate-700">Tip · </span>
            Usá cualquier usuario del seeder con la contraseña{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
              password
            </code>
            . Por ejemplo:{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
              ana.martinez@example.com
            </code>
          </p>
        </div>

        <p className="mt-6 text-center text-[11px] text-slate-400">
          Notification Challenge · v1
        </p>
      </div>
    </div>
  )
}
