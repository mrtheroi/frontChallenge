import { endpoints, http } from '@/shared/api'
import type { JsonApiCollection } from '@/shared/api'

import type { NotificationLogAttributes, NotificationLogFilters } from '../types'

export type LogsQuery = Partial<NotificationLogFilters>

function toApiQuery(filters: LogsQuery): Record<string, string | number | null | undefined> {
  return {
    'filter[status]': filters.status,
    'filter[channel]': filters.channel,
    'filter[category]': filters.category,
    'filter[user_id]': filters.userId,
    'filter[message_id]': filters.messageId,
    'page[number]': filters.page,
    'page[size]': filters.pageSize,
    sort: '-created_at',
  }
}

export async function getNotificationLogs(
  filters: LogsQuery = {},
  signal?: AbortSignal,
): Promise<JsonApiCollection<NotificationLogAttributes>> {
  return http.get<JsonApiCollection<NotificationLogAttributes>>(endpoints.notificationLogs, {
    query: toApiQuery(filters),
    signal,
  })
}
