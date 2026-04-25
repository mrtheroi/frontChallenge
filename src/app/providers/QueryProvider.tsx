import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'

import { configureHttp } from '@/shared/api'
import { clearSession, getCurrentToken } from '@/entities/session'

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 15_000,
            refetchOnWindowFocus: false,
          },
          mutations: {
            retry: 0,
          },
        },
      }),
  )

  // Wire the HTTP client once with the token accessor + global 401 handler.
  if (typeof window !== 'undefined') {
    configureHttp({
      getToken: () => getCurrentToken(),
      onUnauthenticated: () => {
        clearSession()
        client.clear()
        // Full reload is acceptable here — it resets every TanStack cache and the router guards will redirect.
        if (window.location.pathname !== '/login') {
          window.location.assign('/login')
        }
      },
    })
  }

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
