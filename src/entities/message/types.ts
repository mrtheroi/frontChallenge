import type { Category } from '@/entities/category'

export type MessageAttributes = {
  category: Category
  body: string
  created_at: string
}

export type DispatchMeta = {
  dispatched: number
  subscribers: number
}
