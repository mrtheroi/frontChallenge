import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http as msw, HttpResponse } from 'msw'

import { server } from '../../../../tests/mocks/server'
import { configureHttp } from '@/shared/api'
import { useSessionStore } from '@/entities/session'

import { NotificationLogsTable } from './NotificationLogsTable'

const API = 'http://127.0.0.1:8000/api/v1'

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

function sampleLog(overrides: { id?: string; status?: string; channel?: string; category?: string } = {}) {
  return {
    type: 'notification-logs',
    id: overrides.id ?? 'log-1',
    attributes: {
      message_id: 'msg-1',
      status: overrides.status ?? 'sent',
      channel: overrides.channel ?? 'sms',
      category: overrides.category ?? 'sports',
      attempts: 1,
      error: null,
      sent_at: '2026-04-24T20:00:01+00:00',
      created_at: '2026-04-24T20:00:00+00:00',
      user: { id: '1', name: 'Ana Martínez', email: 'ana@example.com', phone: '+1' },
    },
  }
}

function collection(logs: ReturnType<typeof sampleLog>[], pageMeta = { number: 1, size: 15, total: logs.length, last: 1 }) {
  return {
    data: logs,
    meta: { page: pageMeta },
    links: { self: 'x', first: 'x', last: 'x', prev: null, next: null },
  }
}

describe('NotificationLogsTable', () => {
  beforeEach(() => {
    configureHttp({ getToken: () => 'tok' })
    useSessionStore.getState().setSession({
      token: 'tok',
      user: { id: '1', name: 'Ana', email: 'ana@example.com', phone: '+1' },
    })
  })

  it('renders the logs returned by the backend', async () => {
    server.use(
      msw.get(`${API}/notification-logs`, () =>
        HttpResponse.json(collection([sampleLog({ id: 'l-1', status: 'sent' })])),
      ),
    )

    renderWithQuery(<NotificationLogsTable />)

    await waitFor(() => {
      expect(screen.getByText('Ana Martínez')).toBeInTheDocument()
      // Status badge renders the localized label "Enviado" (status=sent).
      expect(screen.getAllByText('Enviado').length).toBeGreaterThanOrEqual(1)
      // Category badge renders the label from CATEGORY_LABELS.
      expect(screen.getAllByText('Sports').length).toBeGreaterThanOrEqual(1)
    })
  })

  it('passes filter params when the user changes status', async () => {
    const queries: string[] = []
    server.use(
      msw.get(`${API}/notification-logs`, ({ request }) => {
        queries.push(new URL(request.url).search)
        return HttpResponse.json(collection([]))
      }),
    )

    renderWithQuery(<NotificationLogsTable />)
    const user = userEvent.setup()

    await waitFor(() => expect(queries.length).toBeGreaterThan(0))

    await user.selectOptions(screen.getByLabelText(/estado/i), 'sent')

    await waitFor(() => {
      expect(queries.some((q) => q.includes('filter%5Bstatus%5D=sent'))).toBe(true)
    })
  })

  it('shows the empty state when there are no logs', async () => {
    server.use(msw.get(`${API}/notification-logs`, () => HttpResponse.json(collection([]))))

    renderWithQuery(<NotificationLogsTable />)

    await waitFor(() => {
      expect(screen.getByText(/Sin registros/i)).toBeInTheDocument()
    })
  })

  it('paginates to the next page via the Siguiente button', async () => {
    const pageNumbers: string[] = []
    server.use(
      msw.get(`${API}/notification-logs`, ({ request }) => {
        const url = new URL(request.url)
        const page = url.searchParams.get('page[number]') ?? '1'
        pageNumbers.push(page)
        return HttpResponse.json(
          collection([sampleLog({ id: `log-page-${page}` })], {
            number: Number(page),
            size: 15,
            total: 30,
            last: 2,
          }),
        )
      }),
    )

    renderWithQuery(<NotificationLogsTable />)
    const user = userEvent.setup()

    await waitFor(() => expect(pageNumbers).toContain('1'))

    await user.click(screen.getByRole('button', { name: /siguiente/i }))

    await waitFor(() => expect(pageNumbers).toContain('2'))
  })
})
