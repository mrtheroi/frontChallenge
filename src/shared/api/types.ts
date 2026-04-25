/**
 * JSON:API core types used across the app. Intentionally narrow — the project
 * does not navigate via `relationships`, so the type models what the backend
 * actually returns.
 */

export type JsonApiResource<TAttributes> = {
  type: string
  id: string
  attributes: TAttributes
}

export type JsonApiError = {
  status: string
  code?: string
  title: string
  detail?: string
  source?: {
    pointer?: string
    parameter?: string
  }
}

export type JsonApiErrorResponse = {
  errors: JsonApiError[]
}

export type JsonApiResponse<TAttributes> = {
  data: JsonApiResource<TAttributes>
  meta?: Record<string, unknown>
}

export type JsonApiPageMeta = {
  number: number
  size: number
  total: number
  last: number
}

export type JsonApiCollection<TAttributes> = {
  data: JsonApiResource<TAttributes>[]
  meta: {
    page: JsonApiPageMeta
  }
  links: {
    self: string
    first: string
    last: string
    prev: string | null
    next: string | null
  }
}
