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
  const { useAdminContent } = await import('../src/store/adminContent')
  await settle()
  return useAdminContent
}

async function loadAdminLocale() {
  vi.resetModules()
  const { useAdminLocale } = await import('../src/store/adminLocale')
  await settle()
  return useAdminLocale
}

describe('console language persistence', () => {
  it('keeps a stored console locale', async () => {
    stubStorage({ 'oh-admin-language': JSON.stringify({ state: { locale: 'ar' }, version: 1 }) })
    const useAdminLocale = await loadAdminLocale()
    expect(useAdminLocale.getState().locale).toBe('ar')
  })

  // zustand skips `migrate` when the stored version already matches the store's,
  // so an edited payload only meets the sanitizer in `merge`.
  it('rejects an unsupported locale at the matching version', async () => {
    stubStorage({
      'oh-language': 'en',
      'oh-admin-language': JSON.stringify({ state: { locale: 'de' }, version: 1 }),
    })
    const useAdminLocale = await loadAdminLocale()
    expect(['fr', 'en', 'ar']).toContain(useAdminLocale.getState().locale)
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
