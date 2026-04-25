import { describe, expect, it, beforeEach } from 'vitest'
import { useSessionStore, getCurrentToken, clearSession } from './session-store'

describe('session-store', () => {
  beforeEach(() => {
    useSessionStore.getState().clear()
  })

  it('starts with empty token and user', () => {
    const state = useSessionStore.getState()
    expect(state.token).toBeNull()
    expect(state.user).toBeNull()
    expect(state.isAuthenticated()).toBe(false)
  })

  it('persists a session via setSession', () => {
    useSessionStore.getState().setSession({
      token: 'tok-abc',
      user: { id: '1', name: 'Ana', email: 'ana@example.com', phone: '+521' },
    })

    const state = useSessionStore.getState()
    expect(state.token).toBe('tok-abc')
    expect(state.user?.name).toBe('Ana')
    expect(state.isAuthenticated()).toBe(true)
    expect(getCurrentToken()).toBe('tok-abc')
  })

  it('clears session via clear()', () => {
    useSessionStore.getState().setSession({
      token: 'tok-abc',
      user: { id: '1', name: 'Ana', email: 'ana@example.com', phone: '+1' },
    })

    clearSession()

    expect(useSessionStore.getState().token).toBeNull()
    expect(useSessionStore.getState().isAuthenticated()).toBe(false)
  })

  it('writes to localStorage under the expected key', () => {
    useSessionStore.getState().setSession({
      token: 'tok-persist',
      user: { id: '7', name: 'Hugo', email: 'hugo@example.com', phone: '+7' },
    })

    const raw = localStorage.getItem('notification-challenge.session')
    expect(raw).not.toBeNull()
    const parsed = JSON.parse(raw!)
    expect(parsed.state.token).toBe('tok-persist')
    expect(parsed.state.user.name).toBe('Hugo')
  })
})
