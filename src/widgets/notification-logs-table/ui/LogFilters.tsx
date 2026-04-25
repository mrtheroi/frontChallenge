import { SlidersHorizontal } from 'lucide-react'

import { CATEGORIES, CATEGORY_LABELS, type Category } from '@/entities/category'
import { CHANNELS, CHANNEL_LABELS, type Channel } from '@/entities/channel'
import {
  NOTIFICATION_STATUSES,
  type NotificationLogFilters,
  type NotificationStatus,
} from '@/entities/notification-log'
import { Button } from '@/shared/ui/button'
import { Label } from '@/shared/ui/label'
import { Select } from '@/shared/ui/select'

type LogFiltersProps = {
  filters: NotificationLogFilters
  onChange: (patch: Partial<NotificationLogFilters>) => void
  onReset: () => void
}

const statusOptions = NOTIFICATION_STATUSES.map((value) => ({ value, label: value }))
const channelOptions = CHANNELS.map((value) => ({ value, label: CHANNEL_LABELS[value] }))
const categoryOptions = CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] }))

export function LogFilters({ filters, onChange, onReset }: LogFiltersProps) {
  const hasActiveFilters = Boolean(filters.status || filters.channel || filters.category)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-400">
        <SlidersHorizontal className="h-3.5 w-3.5" />
        Filtros
      </div>

      <div className="flex flex-col gap-1">
        <Label htmlFor="filter-status" className="text-[11px] text-slate-500">
          Estado
        </Label>
        <Select
          id="filter-status"
          placeholder="Todos"
          options={statusOptions}
          value={filters.status ?? ''}
          onChange={(e) =>
            onChange({ status: (e.target.value || undefined) as NotificationStatus | undefined })
          }
          className="h-9 min-w-[140px] text-xs"
        />
      </div>

      <div className="flex flex-col gap-1">
        <Label htmlFor="filter-channel" className="text-[11px] text-slate-500">
          Canal
        </Label>
        <Select
          id="filter-channel"
          placeholder="Todos"
          options={channelOptions}
          value={filters.channel ?? ''}
          onChange={(e) =>
            onChange({ channel: (e.target.value || undefined) as Channel | undefined })
          }
          className="h-9 min-w-[140px] text-xs"
        />
      </div>

      <div className="flex flex-col gap-1">
        <Label htmlFor="filter-category" className="text-[11px] text-slate-500">
          Categoría
        </Label>
        <Select
          id="filter-category"
          placeholder="Todas"
          options={categoryOptions}
          value={filters.category ?? ''}
          onChange={(e) =>
            onChange({ category: (e.target.value || undefined) as Category | undefined })
          }
          className="h-9 min-w-[140px] text-xs"
        />
      </div>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onReset} className="text-xs">
          Limpiar
        </Button>
      )}
    </div>
  )
}
