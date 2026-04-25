import { CheckCircle2, Clock, RotateCw, XCircle } from 'lucide-react'
import type { ComponentType } from 'react'

import type { NotificationStatus } from '@/entities/notification-log'
import { cn } from '@/shared/lib'

type StatusStyle = {
  className: string
  Icon: ComponentType<{ className?: string }>
  label: string
}

const STATUS_STYLES: Record<NotificationStatus, StatusStyle> = {
  pending: {
    className: 'bg-slate-50 text-slate-600 border-slate-200/60',
    Icon: Clock,
    label: 'Pendiente',
  },
  retrying: {
    className: 'bg-amber-50 text-amber-700 border-amber-200/60',
    Icon: RotateCw,
    label: 'Reintentando',
  },
  sent: {
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
    Icon: CheckCircle2,
    label: 'Enviado',
  },
  failed: {
    className: 'bg-red-50 text-red-600 border-red-200/60',
    Icon: XCircle,
    label: 'Fallido',
  },
}

export function StatusBadge({ status }: { status: NotificationStatus }) {
  const { className, Icon, label } = STATUS_STYLES[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
        className,
      )}
    >
      <Icon className="h-3 w-3" />
      <span>{label}</span>
    </span>
  )
}
