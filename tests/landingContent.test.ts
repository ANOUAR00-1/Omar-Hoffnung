import { describe, expect, it, vi } from 'vitest'

// Mirrors tests/storePersistence.test.ts: zustand's persist middleware reads
// window.localStorage and hydrates at import time.
function stubStorage(initial: Record<string, string>) {
  const raw = new Map(Object.entries(initial))
  const storage = {
    getItem: (key: string) => raw.get(key) ?? null,
    setItem: (key: string, value: string) => { raw.set(key, value) },
    removeItem: (key: string) => { raw.delete(key) },
    clear: () => raw.clear(),
    key: (index: number) => [...raw.keys()][index] ?? null,
    get length() { return raw.size },
  }
  vi.stubGlobal('localStorage', storage)
  vi.stubGlobal('window', { localStorage: storage })
  return storage
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

async function loadLandingStore() {
  vi.resetModules()
  const mod = await import('../frontend/src/store/landingContent')
  await settle()
  return mod
}

const LOCALES = ['fr', 'en', 'ar'] as const

describe('page field registry', () => {
  it('every declared path names a real authored slot in all three languages', async () => {
    stubStorage({})
    const { landingFieldDefault, landingPathExists } = await import('../frontend/src/lib/landingResolver')
    const { pageDefinitions } = await import('../frontend/src/data/pageRegistry')
    for (const page of pageDefinitions) {
      for (const section of page.sections) {
        for (const field of section.fields) {
          for (const locale of LOCALES) {
            expect(landingPathExists(locale, field.path), `${locale} ${page.id}.${section.id} ${field.path}`).toBe(true)
            if (!field.allowEmpty) {
              expect(landingFieldDefault(locale, field.path), `${locale} ${page.id}.${section.id} ${field.path}`).toBeTruthy()
            }
          }
        }
      }
    }
  })

  it('gives every image field a real link, not an internal key', async () => {
    stubStorage({})
    const { landingFieldDefault } = await import('../frontend/src/lib/landingResolver')
    const { pageDefinitions } = await import('../frontend/src/data/pageRegistry')
    for (const page of pageDefinitions) {
      for (const section of page.sections) {
        for (const field of section.fields) {
          if (field.kind !== 'image') continue
          for (const locale of LOCALES) {
            const value = landingFieldDefault(locale, field.path)
            expect(/^https?:\/\//.test(value), `${locale} ${page.id}.${section.id} ${field.path} = ${value}`).toBe(true)
          }
        }
      }
    }
  })

  it('declares each path at most once per page, so the console never edits one value twice', async () => {
    const { pageDefinitions } = await import('../frontend/src/data/pageRegistry')
    for (const page of pageDefinitions) {
      const paths = page.sections.flatMap((section) => section.fields.map((field) => field.path))
      expect(paths.length, page.id).toBe(new Set(paths).size)
    }
  })
})

describe('landing overrides', () => {
  it('applies a stored override and reverts when it is cleared', async () => {
    stubStorage({
      'oh-landing-content': JSON.stringify({
        state: { overrides: { fr: { 'l.home.showcaseTitle': 'Nos salles' }, en: {}, ar: {} } },
        version: 1,
      }),
    })
    const { useLandingContent } = await loadLandingStore()
    const { landingFieldDefault } = await import('../frontend/src/lib/landingResolver')
    const state = useLandingContent.getState()
    expect(state.overrides.fr['l.home.showcaseTitle']).toBe('Nos salles')

    const authored = landingFieldDefault('fr', 'l.home.showcaseTitle')
    expect(authored).not.toBe('Nos salles')

    state.clearField('fr', 'l.home.showcaseTitle')
    expect(useLandingContent.getState().overrides.fr['l.home.showcaseTitle']).toBeUndefined()
    expect(landingFieldDefault('fr', 'l.home.showcaseTitle')).toBe(authored)
  })

  it('treats a blank input as a revert, never as empty page copy', async () => {
    stubStorage({})
    const { useLandingContent } = await loadLandingStore()
    useLandingContent.getState().setField('fr', 'l.home.showcaseTitle', '   ')
    expect(useLandingContent.getState().overrides.fr['l.home.showcaseTitle']).toBeUndefined()
  })

  it('drops the dirty flag when the last override is reverted', async () => {
    stubStorage({})
    const { useLandingContent } = await loadLandingStore()
    const state = useLandingContent.getState()

    state.setField('fr', 'l.home.showcaseTitle', 'Titre')
    expect(useLandingContent.getState().dirty).toBe(true)
    state.setField('fr', 'l.home.showcaseTitle', '   ')
    expect(useLandingContent.getState().dirty).toBe(false)

    state.setField('en', 'l.home.showcaseTitle', 'Title')
    state.clearField('en', 'l.home.showcaseTitle')
    expect(useLandingContent.getState().dirty).toBe(false)

    state.setField('ar', 'l.home.showcaseTitle', 'عنوان')
    state.clearPaths('ar', ['l.home.showcaseTitle'])
    expect(useLandingContent.getState().dirty).toBe(false)
  })

  it('keeps unpublished work after publishing when a published field is restored', async () => {
    stubStorage({})
    const { useLandingContent } = await loadLandingStore()
    const state = useLandingContent.getState()

    state.setField('fr', 'l.home.showcaseImg1', 'Légende modifiée')
    state.clearDirty()
    expect(useLandingContent.getState().dirty).toBe(false)

    // Restoring the authored caption is a change the public site still needs.
    useLandingContent.getState().clearField('fr', 'l.home.showcaseImg1')
    expect(useLandingContent.getState().overrides.fr['l.home.showcaseImg1']).toBeUndefined()
    expect(useLandingContent.getState().dirty).toBe(true)

    // Publishing the restored copy clears the flag again.
    useLandingContent.getState().clearDirty()
    expect(useLandingContent.getState().dirty).toBe(false)
  })

  it('rejects an unsupported locale key in a stored payload', async () => {
    stubStorage({
      'oh-landing-content': JSON.stringify({ state: { overrides: { fr: 'not-a-map', de: { x: 'y' } } }, version: 1 }),
    })
    const { useLandingContent } = await loadLandingStore()
    const overrides = useLandingContent.getState().overrides
    expect(overrides.fr).toEqual({})
    expect('de' in overrides).toBe(false)
  })

  it('carries the old single-slide hero edits into the path namespace', async () => {
    stubStorage({
      'oh-admin-content': JSON.stringify({
        state: { heroOverrides: { fr: { titleLead: 'Apprendre', titleAccent: 'l’allemand', body: 'Texte.' } } },
        version: 5,
      }),
    })
    const { useLandingContent } = await loadLandingStore()
    const hero = useLandingContent.getState().overrides.fr
    expect(hero['hero.0.titleLead']).toBe('Apprendre')
    expect(hero['hero.0.titleAccent']).toBe('l’allemand')
    expect(hero['hero.0.body']).toBe('Texte.')
  })
})
