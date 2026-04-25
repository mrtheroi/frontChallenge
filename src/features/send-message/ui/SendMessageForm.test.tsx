import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http as msw, HttpResponse } from 'msw'

import { server } from '../../../../tests/mocks/server'
import { configureHttp } from '@/shared/api'
import { useSessionStore } from '@/entities/session'

import { SendMessageForm } from './SendMessageForm'

const API = 'http://127.0.0.1:8000/api/v1'

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

describe('SendMessageForm', () => {
  beforeEach(() => {
    configureHttp({ getToken: () => 'tok-active' })
    useSessionStore.getState().setSession({
      token: 'tok-active',
      user: { id: '1', name: 'Ana', email: 'ana@example.com', phone: '+1' },
    })
  })

  it('validates category is required and body is not empty', async () => {
    renderWithQuery(<SendMessageForm />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /enviar mensaje/i }))

    await waitFor(() => {
      expect(screen.getByText(/Elegí una categoría/i)).toBeInTheDocument()
      expect(screen.getByText(/no puede estar vacío/i)).toBeInTheDocument()
    })
  })

  it('submits with Idempotency-Key header and resets on success', async () => {
    let capturedKey: string | null = null
    server.use(
      msw.post(`${API}/messages`, async ({ request }) => {
        capturedKey = request.headers.get('idempotency-key')
        const body = (await request.json()) as { data: { attributes: { category: string; body: string } } }
        return HttpResponse.json(
          {
            data: {
              type: 'messages',
              id: 'msg-uuid-1',
              attributes: {
                category: body.data.attributes.category,
                body: body.data.attributes.body,
                created_at: new Date().toISOString(),
              },
            },
            meta: { dispatched: 8, subscribers: 5 },
          },
          { status: 202 },
        )
      }),
    )

    renderWithQuery(<SendMessageForm />)
    const user = userEvent.setup()

    await user.selectOptions(screen.getByLabelText(/categoría/i), 'sports')
    await user.type(screen.getByLabelText(/mensaje/i), 'Hola fans')
    await user.click(screen.getByRole('button', { name: /enviar mensaje/i }))

    await waitFor(() => {
      expect(capturedKey).toMatch(/^[0-9a-f-]{36}$/i)
    })

    // Body textarea should reset to empty.
    await waitFor(() => {
      expect((screen.getByLabelText(/mensaje/i) as HTMLTextAreaElement).value).toBe('')
    })
  })

  it('generates a different Idempotency-Key on each submit', async () => {
    const keys: string[] = []
    server.use(
      msw.post(`${API}/messages`, async ({ request }) => {
        const key = request.headers.get('idempotency-key')
        if (key) keys.push(key)
        return HttpResponse.json(
          {
            data: {
              type: 'messages',
              id: crypto.randomUUID(),
              attributes: { category: 'sports', body: 'x', created_at: new Date().toISOString() },
            },
            meta: { dispatched: 1, subscribers: 1 },
          },
          { status: 202 },
        )
      }),
    )

    renderWithQuery(<SendMessageForm />)
    const user = userEvent.setup()

    await user.selectOptions(screen.getByLabelText(/categoría/i), 'finance')
    await user.type(screen.getByLabelText(/mensaje/i), 'One')
    await user.click(screen.getByRole('button', { name: /enviar mensaje/i }))
    await waitFor(() => expect(keys).toHaveLength(1))

    await user.selectOptions(screen.getByLabelText(/categoría/i), 'movies')
    await user.type(screen.getByLabelText(/mensaje/i), 'Two')
    await user.click(screen.getByRole('button', { name: /enviar mensaje/i }))
    await waitFor(() => expect(keys).toHaveLength(2))

    expect(keys[0]).not.toBe(keys[1])
  })
})
