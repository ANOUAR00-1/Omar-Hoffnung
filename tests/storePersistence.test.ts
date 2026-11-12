import { describe, expect, it, vi } from 'vitest'

// zustand's persist middleware reads `window.localStorage` (see its
// `createJSONStorage(() => window.localStorage)` default) and hydrates at
// import time, so both globals are stubbed before each store is imported.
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
}

// Hydration resolves through promises, so give it a tick before reading state.
const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

async function loadAdminContent() {
  vi.resetModules()
  const { useAdminContent } = await import('../frontend/src/store/adminContent')
  await settle()
  return useAdminContent
}

async function loadLandingContent() {
  vi.resetModules()
  const { useLandingContent } = await import('../frontend/src/store/landingContent')
  await settle()
  return useLandingContent
}

async function loadSiteSettings() {
  vi.resetModules()
  const { useSiteSettings } = await import('../frontend/src/store/siteSettings')
  await settle()
  return useSiteSettings
}

async function loadMediaLibrary() {
  vi.resetModules()
  const { useMediaLibrary } = await import('../frontend/src/store/mediaLibrary')
  await settle()
  return useMediaLibrary
}

async function loadAdminLocale() {
  vi.resetModules()
  const { useAdminLocale } = await import('../frontend/src/store/adminLocale')
  await settle()
  return useAdminLocale
}

describe('console language persistence', () => {
  it('keeps a stored console locale', async () => {
    stubStorage({ 'oh-admin-language': JSON.stringify({ state: { locale: 'ar' }, version: 1 }) })
    const useAdminLocale = await loadAdminLocale()
    expect(useAdminLocale.getState().locale).toBe('ar')
  })

  it('starts in French when nothing is stored, even if the site is in English', async () => {
    stubStorage({ 'oh-language': 'en' })
    const useAdminLocale = await loadAdminLocale()
    expect(useAdminLocale.getState().locale).toBe('fr')
  })

  // zustand skips `migrate` when the stored version already matches the store's,
  // so an edited payload only meets the sanitizer in `merge`.
  it('rejects an unsupported locale at the matching version and falls back to French', async () => {
    stubStorage({
      'oh-language': 'en',
      'oh-admin-language': JSON.stringify({ state: { locale: 'de' }, version: 1 }),
    })
    const useAdminLocale = await loadAdminLocale()
    expect(useAdminLocale.getState().locale).toBe('fr')
  })

  it('rejects a payload that is not an object', async () => {
    stubStorage({ 'oh-admin-language': '[1,2,3]' })
    const useAdminLocale = await loadAdminLocale()
    expect(['fr', 'en', 'ar']).toContain(useAdminLocale.getState().locale)
  })
})

describe('admin content persistence', () => {
  it('keeps seeded courses and blog posts when nothing is stored', async () => {
    stubStorage({})
    const useAdminContent = await loadAdminContent()
    const state = useAdminContent.getState()
    expect(state.records.courses.length).toBeGreaterThan(0)
    expect(state.blogPosts.length).toBeGreaterThan(0)
    expect(state.blogPosts.every((post) => post.status === 'published')).toBe(true)
  })

  it('repairs a stored payload that is missing collections', async () => {
    stubStorage({
      // v3-era payloads also carried `heroOverrides`; the home page copy moved
      // to the landing store, so a stale key must be dropped, not merged.
      'oh-admin-content': JSON.stringify({ state: { records: {}, blogPosts: [], activities: [], heroOverrides: { fr: { titleLead: 'X', titleAccent: 'Y', body: 'Z' } } }, version: 5 }),
    })
    const useAdminContent = await loadAdminContent()
    const state = useAdminContent.getState()
    for (const collection of ['courses', 'stories', 'team', 'testimonials'] as const) {
      expect(Array.isArray(state.records[collection])).toBe(true)
    }
    expect('heroOverrides' in state).toBe(false)
  })

  it('demotes stored example records instead of publishing them', async () => {
    stubStorage({
      'oh-admin-content': JSON.stringify({
        state: {
          records: {
            testimonials: [{
              id: 'demo-testimonial-1',
              status: 'published',
              translations: {
                fr: { title: 'Exemple', label: '', summary: '', body: '' },
                en: { title: 'Example', label: '', summary: '', body: '' },
                ar: { title: 'مثال', label: '', summary: '', body: '' },
              },
            }],
          },
        },
        version: 5,
      }),
    })
    const useAdminContent = await loadAdminContent()
    const stored = useAdminContent.getState().records.testimonials
    expect(stored.find((record) => record.id === 'demo-testimonial-1')?.status).toBe('draft')
    expect(stored.every((record) => record.status !== 'published' || !record.id.startsWith('demo-'))).toBe(true)
  })
})

describe('working-copy dirty flags', () => {
  it('marks edits dirty in every published store and clears on remote apply', async () => {
    stubStorage({
      'oh-landing-content': JSON.stringify({ state: { overrides: { fr: {}, en: {}, ar: {} }, dirty: false }, version: 1 }),
      'oh-admin-content': JSON.stringify({ state: { records: {}, blogPosts: [], activities: [], dirty: false }, version: 5 }),
      'oh-site-settings': JSON.stringify({ state: { dirty: false }, version: 4 }),
      'oh-media-library': JSON.stringify({ state: { entries: [], dirty: false }, version: 2 }),
    })
    const landing = await loadLandingContent()
    landing.getState().setField('fr', 'l.home.showcaseTitle', 'Titre')
    expect(landing.getState().dirty).toBe(true)
    landing.getState().clearDirty()
    expect(landing.getState().dirty).toBe(false)
    landing.getState().setField('fr', 'l.home.showcaseTitle', 'Titre')
    landing.getState().applyRemote({ fr: {}, en: {}, ar: {} })
    expect(landing.getState().dirty).toBe(false)

    const content = await loadAdminContent()
    const blank = { title: 'T', label: '', summary: '', body: '' }
    content.getState().saveRecord('courses', {
      id: 'x', translations: { fr: blank, en: blank, ar: blank },
      imageUrl: 'https://example.com/a.jpg', status: 'draft', rating: 0, updatedAt: '',
    })
    expect(content.getState().dirty).toBe(true)
    content.getState().applyRemote({ records: {}, blogPosts: [] })
    expect(content.getState().dirty).toBe(false)

    const settings = await loadSiteSettings()
    settings.getState().updateGeneral({ siteName: 'Changed' })
    expect(settings.getState().dirty).toBe(true)
    settings.getState().applyRemote({})
    expect(settings.getState().dirty).toBe(false)

    const media = await loadMediaLibrary()
    media.getState().addEntry({ url: 'https://example.com/a.jpg', alt: '', folder: '' })
    expect(media.getState().dirty).toBe(true)
    media.getState().applyRemote([])
    expect(media.getState().dirty).toBe(false)
  })

  it('keeps a stored dirty flag across hydration', async () => {
    stubStorage({
      'oh-landing-content': JSON.stringify({ state: { overrides: { fr: {}, en: {}, ar: {} }, dirty: true }, version: 1 }),
      'oh-admin-content': JSON.stringify({ state: { records: {}, blogPosts: [], activities: [], dirty: true }, version: 5 }),
      'oh-site-settings': JSON.stringify({ state: { dirty: true }, version: 4 }),
      'oh-media-library': JSON.stringify({ state: { entries: [], dirty: true }, version: 2 }),
    })
    expect((await loadLandingContent()).getState().dirty).toBe(true)
    expect((await loadAdminContent()).getState().dirty).toBe(true)
    expect((await loadSiteSettings()).getState().dirty).toBe(true)
    expect((await loadMediaLibrary()).getState().dirty).toBe(true)
  })
})
