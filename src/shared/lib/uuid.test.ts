import { describe, expect, it } from 'vitest'
import { uuid } from './uuid'

describe('shared/lib/uuid', () => {
  it('generates a string that looks like a UUID v4', () => {
    const id = uuid()
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
  })

  it('generates unique values on each call', () => {
    const ids = new Set(Array.from({ length: 50 }, uuid))
    expect(ids.size).toBe(50)
  })
})
