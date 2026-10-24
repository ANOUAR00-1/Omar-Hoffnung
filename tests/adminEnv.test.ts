import { describe, expect, it } from 'vitest'
import { canUseDemoAdmin } from '../frontend/src/lib/adminEnv'

describe('canUseDemoAdmin', () => {
  it('enables demo access only when explicitly requested during development', () => {
    expect(canUseDemoAdmin(true, 'true')).toBe(true)
  })

  it('never enables demo access in production, even if the local flag is set', () => {
    expect(canUseDemoAdmin(false, 'true')).toBe(false)
  })

  it('stays disabled when the flag is absent or malformed', () => {
    expect(canUseDemoAdmin(true, undefined)).toBe(false)
    expect(canUseDemoAdmin(true, 'TRUE')).toBe(false)
  })
})
