import { describe, expect, it } from 'vitest'
import { buildDemoSeed } from '../frontend/src/lib/demoSeed'
import { pageDefinitions } from '../frontend/src/data/pageRegistry'
import { resolvePageLayout } from '../frontend/src/lib/pageLayout'

describe('local demo seeder', () => {
  const seed = buildDemoSeed()

  it('fills all three languages with clearly labelled QA copy', () => {
    expect(Object.keys(seed.overrides).sort()).toEqual(['ar', 'en', 'fr'])
    const paths = new Set(pageDefinitions.flatMap((page) => page.sections.flatMap((section) => section.fields.map((field) => field.path))))
    for (const locale of ['fr', 'en', 'ar'] as const) {
      const values = seed.overrides[locale]
      expect(Object.keys(values).length).toBeGreaterThan(100)
      expect(paths.size).toBe(Object.keys(values).length)
      const sample = values['c.home.kicker'] ?? Object.values(values)[0]
      expect(sample).toMatch(/QA|تجربة/)
    }
  })

  it('never invents prices or published figures', () => {
    for (const locale of ['fr', 'en', 'ar'] as const) {
      const values = seed.overrides[locale]
      for (const path of Object.keys(values)) {
        if (/^l\.(metrics|stats)\./.test(path) || /cards\.pricing\.value$/.test(path)) {
          expect(values[path], path).not.toMatch(/QA|تجربة/)
        }
      }
      expect(values['v.entries.0.youtubeId']).toMatch(/^[A-Za-z0-9_-]{11}$/)
      expect(values['v.entries.0.name']).not.toMatch(/[A-Z][a-z]+ [A-Z][a-z]+/)
    }
  })

  it('produces a visibly edited composition without hiding the video bands', () => {
    for (const page of pageDefinitions) {
      const layout = seed.layouts[page.id]
      if (!layout) continue
      const resolved = resolvePageLayout(page.id, { [page.id]: layout })
      for (const id of layout.hidden) {
        expect(resolved.hidden).toContain(id)
        expect(id).not.toBe('video')
        expect(id).not.toBe('video-testimonials')
      }
      const required = page.sections.filter((section) => section.required || section.pin).map((section) => section.id)
      for (const id of required) expect(layout.hidden).not.toContain(id)
    }
    expect(seed.layouts.home.order[0]).not.toBe(resolvePageLayout('home', {}).order[1])
  })
})
