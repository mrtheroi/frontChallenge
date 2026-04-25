import { describe, expect, it, beforeEach, vi } from 'vitest'
import { http, request, configureHttp } from './http'
import { HttpError } from './http-error'
import { server } from '../../../tests/mocks/server'
import { http as msw, HttpResponse } from 'msw'

const API = 'http://127.0.0.1:8000/api/v1'

describe('shared/api/http', () => {
  beforeEach(() => {
    configureHttp({ getToken: () => null, onUnauthenticated: () => {} })
  })

  it('sends Accept header with JSON:API media type on GET', async () => {
    let capturedAccept: string | null = null
    server.use(
      msw.get(`${API}/ping`, ({ request }) => {
        capturedAccept = request.headers.get('accept')
        return HttpResponse.json({ data: { type: 'ping', id: '1', attributes: {} } })
      }),
    )

    await http.get('/ping')

    expect(capturedAccept).toBe('application/vnd.api+json')
  })

  it('attaches Bearer token when provider returns one', async () => {
    configureHttp({ getToken: () => 'tok-123' })

    let captured: string | null = null
    server.use(
      msw.get(`${API}/ping`, ({ request }) => {
        captured = request.headers.get('authorization')
        return HttpResponse.json({ data: null })
      }),
    )

    await http.get('/ping')

    expect(captured).toBe('Bearer tok-123')
  })

  it('omits Authorization when there is no token', async () => {
    let captured: string | null = 'not-called-yet'
    server.use(
      msw.get(`${API}/ping`, ({ request }) => {
        captured = request.headers.get('authorization')
        return HttpResponse.json({ data: null })
      }),
    )

    await http.get('/ping')

    expect(captured).toBeNull()
  })

  it('returns undefined on 204 No Content', async () => {
    server.use(msw.delete(`${API}/session`, () => new HttpResponse(null, { status: 204 })))
    const result = await request('/session', { method: 'DELETE' })
    expect(result).toBeUndefined()
  })

  it('parses JSON:API errors into HttpError', async () => {
    server.use(
      msw.post(`${API}/messages`, () =>
        HttpResponse.json(
          {
            errors: [
              { status: '422', title: 'Validation failed', detail: 'body required', source: { pointer: '/data/attributes/body' } },
            ],
          },
          { status: 422 },
        ),
      ),
    )

    const promise = http.post('/messages', {})
    await expect(promise).rejects.toBeInstanceOf(HttpError)

    const err = (await promise.catch((e: unknown) => e)) as HttpError
    expect(err.status).toBe(422)
    expect(err.isValidation).toBe(true)
    expect(err.primaryMessage).toBe('body required')
    expect(err.fieldErrors).toEqual({ '/data/attributes/body': ['body required'] })
  })

  it('triggers onUnauthenticated callback on 401', async () => {
    const onAuth = vi.fn()
    configureHttp({ getToken: () => 'expired', onUnauthenticated: onAuth })

    server.use(
      msw.get(`${API}/auth/me`, () =>
        HttpResponse.json({ errors: [{ status: '401', title: 'unauth' }] }, { status: 401 }),
      ),
    )

    await expect(http.get('/auth/me')).rejects.toThrow(HttpError)
    expect(onAuth).toHaveBeenCalledOnce()
  })

  it('appends query params when provided', async () => {
    let capturedUrl = ''
    server.use(
      msw.get(`${API}/notification-logs`, ({ request }) => {
        capturedUrl = request.url
        return HttpResponse.json({ data: [], meta: { page: { number: 1, size: 15, total: 0, last: 1 } }, links: {} })
      }),
    )

    await http.get('/notification-logs', { query: { 'filter[status]': 'sent', 'page[size]': 10 } })

    expect(capturedUrl).toContain('filter%5Bstatus%5D=sent')
    expect(capturedUrl).toContain('page%5Bsize%5D=10')
  })

  it('drops empty/undefined/null query values', async () => {
    let capturedUrl = ''
    server.use(
      msw.get(`${API}/logs`, ({ request }) => {
        capturedUrl = request.url
        return HttpResponse.json({ data: [] })
      }),
    )

    await http.get('/logs', { query: { a: 'x', b: '', c: null, d: undefined } })

    expect(capturedUrl).toContain('a=x')
    expect(capturedUrl).not.toContain('b=')
    expect(capturedUrl).not.toContain('c=')
    expect(capturedUrl).not.toContain('d=')
  })
})
