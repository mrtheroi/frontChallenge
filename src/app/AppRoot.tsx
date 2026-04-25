import { RouterProvider } from '@tanstack/react-router'

import { QueryProvider } from './providers/QueryProvider'
import { router } from './router/route-tree'

export function AppRoot() {
  return (
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  )
}
