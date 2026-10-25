import { describe, expect, it, vi } from 'vitest'
import { authoredOrder, hideableSections, resolvePageLayout } from '../frontend/src/lib/pageLayout'

// zustand's persist middleware reads `window.localStorage` and hydrates at
// import time, so the globals are stubbed before each store is imported.
function stubStorage(initial: Record<string, string> = {}) {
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

const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

async function loadStore() {
  vi.resetModules()
  const mod = await import('../frontend/src/store/pageLayout')
  await settle()
  return mod
}

describe('page layout resolution', () => {
  it('keeps the authored order, with the banner first and the invitation last', () => {
    const home = resolvePageLayout('home', {})
    expect(home.authored).toBe(true)
    expect(home.order.slice(0, 2)).toEqual(['hero', 'metrics'])
    expect(home.order.at(-1)).toBe('cta')
    expect(new Set(home.order).size).toBe(home.order.length)
  })

  it('leaves the video band in the authored order; the component guards demo clips', () => {
    const authored = resolvePageLayout('home', {})
    expect(authored.authored).toBe(true)
    expect(authored.hidden).toEqual([])
    expect(authored.visible).toContain('video-testimonials')

    // The operator can still hide it explicitly.
    const hidden = resolvePageLayout('home', {
      home: { order: [], hidden: ['video-testimonials'] },
    })
    expect(hidden.authored).toBe(false)
    expect(hidden.hidden).toEqual(['video-testimonials'])
    expect(hidden.visible).not.toContain('video-testimonials')

    const testimonials = resolvePageLayout('testimonials', {})
    expect(testimonials.hidden).toEqual([])
    expect(testimonials.visible).toContain('video')
  })

  it('applies a stored order, drops unknown ids and appends missing ones', () => {
    const resolved = resolvePageLayout('home', {
      home: { order: ['why', 'not-a-section', 'about'], hidden: [] },
    })

    const movable = resolved.order.filter((id) => id !== 'hero' && id !== 'cta')
    expect(movable.slice(0, 2)).toEqual(['why', 'about'])
    // Everything absent from the stored order still renders, in authored order.
    expect(movable).toContain('metrics')
    expect(movable).toContain('faq')
    expect(movable).toHaveLength(authoredOrder('home').length)
    expect(new Set(movable).size).toBe(movable.length)
  })

  it('never moves or hides the pinned or required sections', () => {
    const resolved = resolvePageLayout('home', {
      home: { order: ['cta', 'hero', 'visit'], hidden: ['hero', 'cta', 'visit'] },
    })

    expect(resolved.order[0]).toBe('hero')
    expect(resolved.order.at(-1)).toBe('cta')
    expect(resolved.hidden).toEqual(['visit'])
    expect(resolved.visible).not.toContain('visit')
  })

  it('ignores hidden ids that no longer exist', () => {
    const resolved = resolvePageLayout('about', {
      about: { order: [], hidden: ['story', 'deleted-section'] },
    })
    expect(resolved.hidden).toEqual(['story'])
  })

  it('only offers hideable sections to the console', () => {
    const ids = hideableSections('contact').map((section) => section.id)
    expect(ids).not.toContain('hero')
    expect(ids).toContain('info-cards')
    expect(ids).toContain('faq')
  })

  it('returns an empty layout for an unknown page', () => {
    const resolved = resolvePageLayout('ghost' as never, {})
    expect(resolved.sections).toEqual([])
    expect(resolved.order).toEqual([])
  })
})

describe('page layout store', () => {
  it('hides and restores a section', async () => {
    stubStorage()
    const { usePageLayoutStore } = await loadStore()

    usePageLayoutStore.getState().toggleHidden('about', 'story')
    let layout = usePageLayoutStore.getState().layouts.about
    expect(layout?.hidden).toEqual(['story'])

    // Required and pinned sections are not hideable.
    usePageLayoutStore.getState().toggleHidden('about', 'hero')
    expect(usePageLayoutStore.getState().layouts.about?.hidden).toEqual(['story'])

    usePageLayoutStore.getState().toggleHidden('about', 'story')
    expect(usePageLayoutStore.getState().layouts.about?.hidden).toEqual([])
  })

  it('moves one section at a time and stops at the edges', async () => {
    stubStorage()
    const { usePageLayoutStore } = await loadStore()

    usePageLayoutStore.getState().move('about', 'story', 1)
    expect(usePageLayoutStore.getState().layouts.about?.order).toEqual(['values', 'story', 'campus'])

    usePageLayoutStore.getState().move('about', 'story', -1)
    expect(usePageLayoutStore.getState().layouts.about?.order).toEqual(['story', 'values', 'campus'])

    // Already first: the move is a no-op rather than an error.
    usePageLayoutStore.getState().move('about', 'story', -1)
    expect(usePageLayoutStore.getState().layouts.about?.order).toEqual(['story', 'values', 'campus'])

    usePageLayoutStore.getState().move('about', 'story', 5)
    expect(usePageLayoutStore.getState().layouts.about?.order).toEqual(['story', 'values', 'campus'])
  })

  it('restores a section to its authored place and visibility', async () => {
    stubStorage()
    const { usePageLayoutStore } = await loadStore()

    const section = 'faq'
    usePageLayoutStore.getState().toggleHidden('home', section)
    const moved = [section, ...authoredOrder('home').filter((id) => id !== section)]
    usePageLayoutStore.getState().setOrder('home', moved)
    expect(usePageLayoutStore.getState().layouts.home?.order?.[0]).toBe(section)

    usePageLayoutStore.getState().resetSection('home', section)

    const layout = usePageLayoutStore.getState().layouts.home
    expect(layout?.order).toEqual(authoredOrder('home'))
    expect(layout?.hidden).toEqual([])
  })

  it('drops a page entry on reset, bringing the authored defaults back', async () => {
    stubStorage()
    const { usePageLayoutStore } = await loadStore()

    usePageLayoutStore.getState().toggleHidden('about', 'story')
    expect('about' in usePageLayoutStore.getState().layouts).toBe(true)

    usePageLayoutStore.getState().resetPage('about')
    expect('about' in usePageLayoutStore.getState().layouts).toBe(false)

    const resolved = resolvePageLayout('about', usePageLayoutStore.getState().layouts)
    expect(resolved.authored).toBe(true)
    expect(resolved.visible).toContain('story')
  })

  it('keeps edits marked dirty and clears the flag on remote apply', async () => {
    stubStorage()
    const { usePageLayoutStore } = await loadStore()
    expect(usePageLayoutStore.getState().dirty).toBe(false)

    usePageLayoutStore.getState().toggleHidden('about', 'story')
    expect(usePageLayoutStore.getState().dirty).toBe(true)

    usePageLayoutStore.getState().clearDirty()
    expect(usePageLayoutStore.getState().dirty).toBe(false)

    usePageLayoutStore.getState().toggleHidden('about', 'story')
    usePageLayoutStore.getState().applyRemote({ about: { order: [], hidden: [] } })
    expect(usePageLayoutStore.getState().dirty).toBe(false)
  })

  it('hydrates a stored dirty flag', async () => {
    stubStorage({
      'oh-page-layout': JSON.stringify({
        state: { dirty: true, layouts: { about: { order: [], hidden: ['story'] } } },
        version: 1,
      }),
    })
    const { usePageLayoutStore } = await loadStore()
    expect(usePageLayoutStore.getState().dirty).toBe(true)
    expect(usePageLayoutStore.getState().layouts.about?.hidden).toEqual(['story'])
  })

  it('sanitizes a stored payload before it reaches the page', async () => {
    stubStorage({
      'oh-page-layout': JSON.stringify({
        state: {
          layouts: {
            about: { order: ['hero', 'bogus', 'story'], hidden: ['hero', 'bogus', 'story'] },
            ghost: { order: [], hidden: [] },
          },
        },
        version: 1,
      }),
    })
    const { usePageLayoutStore } = await loadStore()

    const layouts = usePageLayoutStore.getState().layouts
    expect(layouts.about).toEqual({ order: ['story'], hidden: ['story'] })
    expect('ghost' in layouts).toBe(false)
  })

  it('accepts a server document through applyRemote', async () => {
    stubStorage()
    const { usePageLayoutStore } = await loadStore()

    usePageLayoutStore.getState().applyRemote({
      home: { order: ['cta', 'hero', 'visit'], hidden: ['hero', 'visit'] },
      nonsense: { order: [], hidden: [] },
    })

    const layouts = usePageLayoutStore.getState().layouts
    expect(layouts.home).toEqual({ order: ['visit'], hidden: ['visit'] })
    expect('nonsense' in layouts).toBe(false)
  })
})
