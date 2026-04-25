import { useMemo } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'

import { CategoryBadge } from '@/entities/category'
import { CHANNEL_LABELS } from '@/entities/channel'
import {
  getNotificationLogs,
  type NotificationLogAttributes,
  type NotificationLogUser,
  type NotificationStatus,
} from '@/entities/notification-log'
import { useLogsFilterState } from '@/features/filter-logs'
import type { JsonApiResource } from '@/shared/api'
import { cn } from '@/shared/lib'
import { Skeleton } from '@/shared/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'

import { LogFilters } from './LogFilters'
import { LogsPagination } from './LogsPagination'
import { StatusBadge } from './StatusBadge'

type LogRow = JsonApiResource<NotificationLogAttributes>

const POLLING_MS = 5_000

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Date(value).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function useColumns(): ColumnDef<LogRow>[] {
  return useMemo(
    () => [
      {
        id: 'status',
        header: 'Estado',
        cell: ({ row }) => <StatusBadge status={row.original.attributes.status as NotificationStatus} />,
      },
      {
        id: 'channel',
        header: 'Canal',
        cell: ({ row }) => (
          <span className="text-sm text-slate-700">
            {CHANNEL_LABELS[row.original.attributes.channel]}
          </span>
        ),
      },
      {
        id: 'category',
        header: 'Categoría',
        cell: ({ row }) => <CategoryBadge category={row.original.attributes.category} />,
      },
      {
        id: 'user',
        header: 'Destinatario',
        cell: ({ row }) => {
          const user: NotificationLogUser = row.original.attributes.user
          return (
            <div className="flex flex-col">
              <span className="truncate text-sm font-medium text-slate-900">{user.name}</span>
              <span className="truncate text-xs text-slate-400">{user.email}</span>
            </div>
          )
        },
      },
      {
        id: 'attempts',
        header: 'Intentos',
        cell: ({ row }) => (
          <span className="text-sm tabular-nums text-slate-700">
            {row.original.attributes.attempts}
          </span>
        ),
      },
      {
        id: 'sent_at',
        header: 'Enviado',
        cell: ({ row }) => (
          <span className="text-xs tabular-nums text-slate-500">
            {formatDate(row.original.attributes.sent_at)}
          </span>
        ),
      },
      {
        id: 'created_at',
        header: 'Creado',
        cell: ({ row }) => (
          <span className="text-xs tabular-nums text-slate-500">
            {formatDate(row.original.attributes.created_at)}
          </span>
        ),
      },
    ],
    [],
  )
}

function TableSkeletonRows({ columnCount }: { columnCount: number }) {
  return (
    <>
      {Array.from({ length: 5 }).map((_, rowIndex) => (
        <TableRow
          key={`sk-${rowIndex}`}
          className={cn(
            'border-b border-slate-100',
            rowIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50/50',
          )}
        >
          {Array.from({ length: columnCount }).map((_, cellIndex) => (
            <TableCell key={`sk-${rowIndex}-${cellIndex}`} className="py-3">
              <Skeleton className="h-4 w-20" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  )
}

export function NotificationLogsTable() {
  const { filters, update, reset } = useLogsFilterState()
  const columns = useColumns()

  const query = useQuery({
    queryKey: ['notification-logs', filters],
    queryFn: ({ signal }) => getNotificationLogs(filters, signal),
    refetchInterval: POLLING_MS,
    placeholderData: keepPreviousData,
  })

  const rows = query.data?.data ?? []

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-slate-900">
            Historial de notificaciones
          </h3>
          <p className="text-xs text-slate-500">
            {query.isFetching
              ? 'Actualizando en tiempo real…'
              : `Se actualiza automáticamente cada ${POLLING_MS / 1000}s.`}
          </p>
        </div>
        <LogFilters filters={filters} onChange={update} onReset={reset} />
      </div>

      {query.isError && (
        <p role="alert" className="text-sm text-red-600">
          {query.error instanceof Error ? query.error.message : 'No se pudieron cargar los logs'}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white/70 shadow-sm backdrop-blur-sm">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-slate-200/70 bg-slate-50/60 hover:bg-slate-50/60">
              {table.getHeaderGroups()[0]?.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="px-6 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {query.isLoading && !query.data && <TableSkeletonRows columnCount={columns.length} />}

            {!query.isLoading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-sm text-slate-500">
                  Sin registros con los filtros actuales.
                </TableCell>
              </TableRow>
            )}

            {table.getRowModel().rows.map((row, rowIndex) => (
              <TableRow
                key={row.id}
                className={cn(
                  'border-b border-slate-100 transition-colors duration-150',
                  rowIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50/50',
                  'hover:bg-blue-50/40',
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="px-6 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {query.data && <LogsPagination page={query.data.meta.page} onChange={update} />}
    </section>
  )
}
