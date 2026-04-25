import { SendMessageDialog } from '@/features/send-message'
import { AppHeader } from '@/widgets/app-header'
import { NotificationLogsTable } from '@/widgets/notification-logs-table'

type DashboardPageProps = {
  onLogout?: () => void
}

export function DashboardPage({ onLogout }: DashboardPageProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader onLogout={onLogout} />
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Notificaciones</h2>
            <p className="text-sm text-slate-500">
              Enviá mensajes y hacé seguimiento del despacho por canal y usuario.
            </p>
          </div>
          <SendMessageDialog />
        </div>

        <NotificationLogsTable />
      </main>
    </div>
  )
}
