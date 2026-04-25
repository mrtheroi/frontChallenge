import type { JsonApiError } from './types'

export class HttpError extends Error {
  readonly status: number
  readonly errors: JsonApiError[]

  constructor(status: number, errors: JsonApiError[]) {
    const first = errors[0]
    super(first?.detail ?? first?.title ?? `HTTP ${status}`)
    this.name = 'HttpError'
    this.status = status
    this.errors = errors
  }

  /**
   * Returns the first error's detail or title — handy for toasts.
   */
  get primaryMessage(): string {
    return this.message
  }

  /**
   * Returns validation errors mapped by pointer (e.g. "/data/attributes/body" → ["required"]).
   */
  get fieldErrors(): Record<string, string[]> {
    const map: Record<string, string[]> = {}
    for (const err of this.errors) {
      const key = err.source?.pointer ?? err.source?.parameter ?? '_'
      if (!map[key]) map[key] = []
      map[key].push(err.detail ?? err.title)
    }
    return map
  }

  get isUnauthenticated(): boolean {
    return this.status === 401
  }

  get isValidation(): boolean {
    return this.status === 422
  }

  get isRateLimited(): boolean {
    return this.status === 429
  }

  get isIdempotencyConflict(): boolean {
    return this.status === 409
  }
}
