import type { Category } from '@/entities/category'
import type { Channel } from '@/entities/channel'

export const NOTIFICATION_STATUSES = ['pending', 'retrying', 'sent', 'failed'] as const
export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number]

export type NotificationLogUser = {
  id: string
  name: string
  email: string
  phone: string
}

export type NotificationLogAttributes = {
  message_id: string
  status: NotificationStatus
  channel: Channel
  category: Category
  attempts: number
  error: string | null
  sent_at: string | null
  created_at: string
  user: NotificationLogUser
}

export type NotificationLogFilters = {
  status?: NotificationStatus
  channel?: Channel
  category?: Category
  userId?: number
  messageId?: string
  page?: number
  pageSize?: number
}
