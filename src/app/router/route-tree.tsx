import { createRootRoute, createRoute, createRouter, redirect, Outlet } from '@tanstack/react-router'

import { getCurrentToken } from '@/entities/session'
import { DashboardPage } from '@/pages/dashboard'
import { LoginPage } from '@/pages/login'
import { Toaster } from '@/shared/ui/toaster'

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster />
    </>
  ),
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: getCurrentToken() ? '/dashboard' : '/login' })
  },
})

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  beforeLoad: () => {
    if (getCurrentToken()) {
      throw redirect({ to: '/dashboard' })
    }
  },
  component: function LoginRouteComponent() {
    return <LoginPage onLoginSuccess={() => router.navigate({ to: '/dashboard' })} />
  },
})

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  beforeLoad: () => {
    if (!getCurrentToken()) {
      throw redirect({ to: '/login' })
    }
  },
  component: function DashboardRouteComponent() {
    return <DashboardPage onLogout={() => router.navigate({ to: '/login' })} />
  },
})

const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '*',
  component: () => (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-slate-500">Página no encontrada.</p>
    </div>
  ),
})

const routeTree = rootRoute.addChildren([indexRoute, loginRoute, dashboardRoute, notFoundRoute])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
