import { env } from '@/shared/config'

import { HttpError } from './http-error'
import type { JsonApiErrorResponse } from './types'

const JSON_API_MEDIA_TYPE = 'application/vnd.api+json'

type TokenProvider = () => string | null
type OnUnauthenticated = () => void

let tokenProvider: TokenProvider = () => null
let onUnauthenticated: OnUnauthenticated = () => {}

/**
 * Wires the auth store to the HTTP client without creating a circular dep.
 * Called from `app/providers` at bootstrap.
 */
export function configureHttp(opts: {
  getToken: TokenProvider
  onUnauthenticated?: OnUnauthenticated
}) {
  tokenProvider = opts.getToken
  onUnauthenticated = opts.onUnauthenticated ?? (() => {})
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  body?: unknown
  query?: Record<string, string | number | null | undefined>
  headers?: Record<string, string>
  signal?: AbortSignal
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = new URL(env.apiUrl + path)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === null || value === undefined || value === '') continue
      url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

export async function request<TResponse>(path: string, opts: RequestOptions = {}): Promise<TResponse> {
  const method = opts.method ?? 'GET'
  const token = tokenProvider()

  const headers: Record<string, string> = {
    Accept: JSON_API_MEDIA_TYPE,
    ...opts.headers,
  }

  if (opts.body !== undefined) {
    headers['Content-Type'] = JSON_API_MEDIA_TYPE
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(buildUrl(path, opts.query), {
    method,
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    signal: opts.signal,
  })

  if (response.status === 204) {
    return undefined as TResponse
  }

  const text = await response.text()
  const parsed = text.length > 0 ? (JSON.parse(text) as unknown) : null

  if (!response.ok) {
    const errors =
      parsed && typeof parsed === 'object' && 'errors' in parsed
        ? (parsed as JsonApiErrorResponse).errors
        : [{ status: String(response.status), title: response.statusText || 'Request failed' }]

    const error = new HttpError(response.status, errors)

    if (error.isUnauthenticated) {
      onUnauthenticated()
    }

    throw error
  }

  return parsed as TResponse
}

export const http = {
  get: <T>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...opts, method: 'GET' }),
  post: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...opts, method: 'POST', body }),
  delete: <T>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...opts, method: 'DELETE' }),
}
