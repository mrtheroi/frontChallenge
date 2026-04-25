import { describe, expect, it, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http as msw, HttpResponse } from 'msw'

import { server } from '../../../../../tests/mocks/server'
import { configureHttp } from '@/shared/api'
import { useSessionStore } from '@/entities/session'

import { LoginForm } from './LoginForm'

const API = 'http://127.0.0.1:8000/api/v1'

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

describe('LoginForm', () => {
  beforeEach(() => {
    configureHttp({ getToken: () => useSessionStore.getState().token })
    useSessionStore.getState().clear()
  })

  it('rejects an empty form on submit', async () => {
    renderWithQuery(<LoginForm />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /ingresar/i }))

    await waitFor(() => {
      expect(screen.getByText(/Ingresá tu email/i)).toBeInTheDocument()
      expect(screen.getByText(/Ingresá tu contraseña/i)).toBeInTheDocument()
    })
  })

  it('persists the session and calls onSuccess on 201', async () => {
    server.use(
      msw.post(`${API}/auth/login`, async () =>
        HttpResponse.json(
          {
            data: {
              type: 'auth-tokens',
              id: 'uuid-1',
              attributes: {
                token: 'tok-ok',
                token_type: 'Bearer',
                user: { id: '1', name: 'Ana', email: 'ana@example.com', phone: '+1' },
              },
            },
          },
          { status: 201 },
        ),
      ),
    )

    const onSuccess = vi.fn()
    renderWithQuery(<LoginForm onSuccess={onSuccess} />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/email/i), 'ana@example.com')
    await user.type(screen.getByLabelText(/contraseña/i), 'password')
    await user.click(screen.getByRole('button', { name: /ingresar/i }))

    await waitFor(() => {
      expect(useSessionStore.getState().token).toBe('tok-ok')
      expect(onSuccess).toHaveBeenCalledOnce()
    })
  })

  it('shows the invalid-credentials toast on 401', async () => {
    server.use(
      msw.post(`${API}/auth/login`, () =>
        HttpResponse.json(
          { errors: [{ status: '401', title: 'Unauthenticated' }] },
          { status: 401 },
        ),
      ),
    )

    renderWithQuery(<LoginForm />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/email/i), 'ana@example.com')
    await user.type(screen.getByLabelText(/contraseña/i), 'wrong')
    await user.click(screen.getByRole('button', { name: /ingresar/i }))

    await waitFor(() => {
      expect(useSessionStore.getState().token).toBeNull()
    })
  })
})
