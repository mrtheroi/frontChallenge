import { useState, useCallback } from 'react'

import type { NotificationLogFilters } from '@/entities/notification-log'

const DEFAULT_PAGE_SIZE = 15

export function useLogsFilterState() {
  const [filters, setFilters] = useState<NotificationLogFilters>({
    pageSize: DEFAULT_PAGE_SIZE,
    page: 1,
  })

  const update = useCallback((patch: Partial<NotificationLogFilters>) => {
    setFilters((prev) => {
      // Reset page to 1 when any filter other than page changes.
      const resetsPage = Object.keys(patch).some((key) => key !== 'page')
      return { ...prev, ...patch, page: resetsPage ? 1 : (patch.page ?? prev.page) }
    })
  }, [])

  const reset = useCallback(() => {
    setFilters({ pageSize: DEFAULT_PAGE_SIZE, page: 1 })
  }, [])

  return { filters, update, reset }
}
