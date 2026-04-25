import type { JsonApiPageMeta } from '@/shared/api'
import { getVisiblePages } from '@/shared/lib'
import { Button } from '@/shared/ui/button'

type LogsPaginationProps = {
  page: JsonApiPageMeta
  onChange: (patch: { page: number }) => void
}

export function LogsPagination({ page, onChange }: LogsPaginationProps) {
  const atFirst = page.number <= 1
  const atLast = page.number >= page.last
  const from = page.total === 0 ? 0 : (page.number - 1) * page.size + 1
  const to = Math.min(page.number * page.size, page.total)
  const pages = getVisiblePages(page.number, page.last)

  return (
    <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500">
        Mostrando <span className="font-medium text-slate-700">{from}</span>–
        <span className="font-medium text-slate-700">{to}</span> de{' '}
        <span className="font-medium text-slate-700">{page.total}</span>
      </p>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          disabled={atFirst}
          onClick={() => onChange({ page: page.number - 1 })}
          aria-label="Página anterior"
          className="h-8 w-8 p-0 text-slate-500"
        >
          ‹
        </Button>

        {pages.map((p, idx) =>
          p === '...' ? (
            <span key={`dots-${idx}`} className="px-1 text-xs text-slate-400">
              …
            </span>
          ) : (
            <Button
              key={p}
              variant="outline"
              size="sm"
              onClick={() => onChange({ page: p })}
              className={
                'h-8 w-8 p-0 text-xs ' +
                (page.number === p
                  ? 'border-blue-200 bg-blue-50 text-blue-600 ring-1 ring-blue-200/60'
                  : 'text-slate-600')
              }
            >
              {p}
            </Button>
          ),
        )}

        <Button
          variant="outline"
          size="sm"
          disabled={atLast}
          onClick={() => onChange({ page: page.number + 1 })}
          aria-label="Página siguiente"
          className="h-8 w-8 p-0 text-slate-500"
        >
          ›
        </Button>
      </div>
    </div>
  )
}
