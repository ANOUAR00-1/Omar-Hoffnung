import { afterEach, describe, expect, it } from 'vitest'
import { useSiteSettings } from '../frontend/src/store/siteSettings'

afterEach(() => useSiteSettings.getState().resetAll())

describe('site settings URL boundaries', () => {
  it('does not persist executable or insecure href schemes from edited settings', () => {
    const defaults = useSiteSettings.getState().general
    useSiteSettings.getState().updateGeneral({
      phoneHref: 'javascript:alert(1)',
      mapsQuery: 'data:text/html,unsafe',
      instagramUrl: 'javascript:alert(2)',
    })

    const saved = useSiteSettings.getState().general
    expect(saved.phoneHref).toBe(defaults.phoneHref)
    expect(saved.mapsQuery).toBe(defaults.mapsQuery)
    expect(saved.instagramUrl).toBe(defaults.instagramUrl)
  })
})
