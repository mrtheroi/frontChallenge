import { LoginForm } from '@/features/auth/login-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'

type LoginPageProps = {
  onLoginSuccess?: () => void
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Notification Challenge</CardTitle>
          <CardDescription>Ingresá con un usuario del seeder (password: password).</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm onSuccess={onLoginSuccess} />
          <p className="mt-6 text-center text-xs text-slate-500">
            Ej: <span className="font-mono">ana.martinez@example.com</span>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
