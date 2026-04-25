import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

import type { AuthSession, User } from '../types'

type SessionState = {
  token: string | null
  user: User | null
  setSession: (session: AuthSession) => void
  clear: () => void
  isAuthenticated: () => boolean
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      setSession: ({ token, user }) => set({ token, user }),
      clear: () => set({ token: null, user: null }),
      isAuthenticated: () => get().token !== null,
    }),
    {
      name: 'notification-challenge.session',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
)

/**
 * Non-hook accessor used by the HTTP layer to read the current token without
 * coupling to React's render cycle.
 */
export function getCurrentToken(): string | null {
  return useSessionStore.getState().token
}

export function clearSession(): void {
  useSessionStore.getState().clear()
}
