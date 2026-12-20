import { beforeEach, describe, expect, it, vi } from 'vitest'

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
  vi.stubGlobal('window', { localStorage: storage, location: { search: '' } })
  return storage
}

const ok = (body: unknown) => ({
  ok: true, status: 200, json: async () => body,
})
const fail = (status: number) => ({
  ok: false, status, json: async () => ({ error: 'nope' }),
})

async function load() {
  vi.resetModules()
  await Promise.resolve()
  const [client, landing, content, settings, media, layout, pageLayout] = await Promise.all([
    import('../frontend/src/lib/contentClient'),
    import('../frontend/src/store/landingContent'),
    import('../frontend/src/store/adminContent'),
    import('../frontend/src/store/siteSettings'),
    import('../frontend/src/store/mediaLibrary'),
    import('../frontend/src/store/pageLayout'),
    import('../frontend/src/lib/pageLayout'),
  ])
  return {
    client,
    landing: landing.useLandingContent,
    content: content.useAdminContent,
    settings: settings.useSiteSettings,
    media: media.useMediaLibrary,
    layout: layout.usePageLayoutStore,
    resolve: pageLayout.resolvePageLayout,
  }
}

const REMOTE = {
  landing: { fr: { 'l.home.showcaseTitle': 'Depuis le serveur' }, en: {}, ar: {} },
  pages: { home: { order: ['hero', 'faq'], hidden: ['metrics'] } },
  settings: { defaultLocale: 'en' },
}

beforeEach(() => {
  vi.unstubAllGlobals()
  stubStorage()
})

describe('public content loading', () => {
  it('applies clean namespaces including pages', async () => {
    const { client, landing, layout } = await load()
    vi.stubGlobal('fetch', vi.fn(async () => ok(REMOTE)))

    expect(await client.loadPublicContent()).toBe(true)
    expect(landing.getState().overrides.fr['l.home.showcaseTitle']).toBe('Depuis le serveur')
    expect(layout.getState().layouts.home?.order).toEqual(['faq'])
    expect(layout.getState().dirty).toBe(false)
  })

  it('skips only the namespaces that are dirty, re-checking at apply time', async () => {
    const { client, landing, layout } = await load()
    landing.getState().setField('fr', 'l.home.showcaseTitle', 'Brouillon local')
    expect(landing.getState().dirty).toBe(true)

    let resolveFetch: (value: unknown) => void = () => {}
    const pending = new Promise((resolve) => { resolveFetch = resolve })
    vi.stubGlobal('fetch', vi.fn(async () => pending))

    const loading = client.loadPublicContent()
    // An edit made while the request is open still wins.
    layout.getState().toggleHidden('about', 'story')
    resolveFetch(ok(REMOTE))
    await loading

    expect(landing.getState().overrides.fr['l.home.showcaseTitle']).toBe('Brouillon local')
    expect(landing.getState().dirty).toBe(true)
    expect(layout.getState().dirty).toBe(true)
    expect(layout.getState().layouts.home).toBeUndefined()
  })

  it('never fetches in preview mode, even through the cached loader', async () => {
    const { client } = await load()
    const fetchMock = vi.fn(async () => ok(REMOTE))
    vi.stubGlobal('fetch', fetchMock)
    ;(window as { location: { search: string } }).location.search = '?preview=1'

    expect(await client.loadPublicContent()).toBe(true)
    await client.loadPublicContentOnce()
    await client.loadPublicContentOnce()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('keeps the one-fetch-per-page-load cache', async () => {
    const { client } = await load()
    const fetchMock = vi.fn(async () => ok(REMOTE))
    vi.stubGlobal('fetch', fetchMock)

    await client.loadPublicContentOnce()
    await client.loadPublicContentOnce()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not cache a failed load, so the next mount retries', async () => {
    const { client, landing } = await load()
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(fail(503))
      .mockResolvedValueOnce(ok(REMOTE))
    vi.stubGlobal('fetch', fetchMock)

    expect(await client.loadPublicContentOnce()).toBe(false)
    expect(await client.loadPublicContentOnce()).toBe(true)
    expect(landing.getState().overrides.fr['l.home.showcaseTitle']).toBe('Depuis le serveur')
    // The successful load is still cached.
    expect(await client.loadPublicContentOnce()).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('signs out with a JSON content type, matching the API contract', async () => {
    const { client } = await load()
    const fetchMock = vi.fn(async () => ({ ok: true, status: 204, json: async () => null }))
    vi.stubGlobal('fetch', fetchMock)

    await client.signOut()
    expect(fetchMock).toHaveBeenCalledWith('/api/auth/logout', expect.objectContaining({
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
    }))
  })
})

describe('publishing', () => {
  it('publishes pages, clears dirty on success and remembers the revision', async () => {
    const { client, landing, layout } = await load()
    landing.getState().setField('fr', 'l.home.showcaseTitle', 'A publier')
    layout.getState().toggleHidden('about', 'story')
    const calls: string[] = []
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      calls.push(url)
      return ok({ rev: 4 })
    }))

    const result = await client.publishLocal()
    expect(result.ok).toBe(true)
    expect(calls).toContain('/api/admin/documents/pages')
    expect(landing.getState().dirty).toBe(false)
    expect(layout.getState().dirty).toBe(false)
    expect(JSON.parse(localStorage.getItem('oh-content-revs') ?? '{}').pages).toBe(4)
  })

  it('keeps every flag set when any document is rejected', async () => {
    const { client, landing, layout } = await load()
    landing.getState().setField('fr', 'l.home.showcaseTitle', 'A publier')
    layout.getState().toggleHidden('about', 'story')
    vi.stubGlobal('fetch', vi.fn(async () => fail(409)))

    expect((await client.publishLocal()).ok).toBe(false)
    expect(landing.getState().dirty).toBe(true)
    expect(layout.getState().dirty).toBe(true)
  })

  it('names the failure for every refusal the server can answer with', async () => {
    const cases: [number, string][] = [
      [401, 'unauthorized'],
      [409, 'conflict'],
      [413, 'oversized'],
      [422, 'rejected'],
      [400, 'failed'],
      [429, 'failed'],
      [500, 'failed'],
      [503, 'failed'],
    ]
    for (const [status, reason] of cases) {
      const { client, layout } = await load()
      layout.getState().toggleHidden('about', 'story')
      vi.stubGlobal('fetch', vi.fn(async () => fail(status)))

      expect(await client.publishLocal()).toEqual({ ok: false, reason })
      expect(layout.getState().dirty).toBe(true)
    }
  })

  it('never reports success when a document is refused with 413', async () => {
    const { client, landing, layout } = await load()
    landing.getState().setField('fr', 'l.home.showcaseTitle', 'A publier')
    layout.getState().toggleHidden('about', 'story')
    vi.stubGlobal('fetch', vi.fn(async () => fail(413)))

    expect(await client.publishLocal()).toEqual({ ok: false, reason: 'oversized' })
    expect(landing.getState().dirty).toBe(true)
    expect(layout.getState().dirty).toBe(true)
  })

  it('stops at the first server error and saves the revisions that already landed', async () => {
    const { client, landing, layout } = await load()
    landing.getState().setField('fr', 'l.home.showcaseTitle', 'A publier')
    layout.getState().toggleHidden('about', 'story')
    const seen: { key: string; rev: number | null }[] = []
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: { body: string }) => {
      const key = url.split('/').pop() as string
      seen.push({ key, rev: JSON.parse(init.body).rev })
      return key === 'pages' ? fail(503) : ok({ rev: 2 })
    }))

    expect(await client.publishLocal()).toEqual({ ok: false, reason: 'failed' })
    expect(seen.map((entry) => entry.key)).toEqual(['landing', 'pages'])
    expect(landing.getState().dirty).toBe(true)
    expect(layout.getState().dirty).toBe(true)
    expect(JSON.parse(localStorage.getItem('oh-content-revs') ?? '{}').landing).toBe(2)

    // The retry carries the revision the server gave landing, so it does not
    // collide with the first attempt.
    seen.length = 0
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: { body: string }) => {
      seen.push({ key: url.split('/').pop() as string, rev: JSON.parse(init.body).rev })
      return ok({ rev: 3 })
    }))
    expect((await client.publishLocal()).ok).toBe(true)
    expect(seen[0]).toEqual({ key: 'landing', rev: 2 })
    expect(landing.getState().dirty).toBe(false)
    expect(layout.getState().dirty).toBe(false)
  })

  it('keeps the revisions that landed when the connection drops mid-publish', async () => {
    const { client, landing, layout } = await load()
    landing.getState().setField('fr', 'l.home.showcaseTitle', 'A publier')
    layout.getState().toggleHidden('about', 'story')
    let calls = 0
    vi.stubGlobal('fetch', vi.fn(async () => {
      calls += 1
      if (calls === 1) return ok({ rev: 5 })
      throw new TypeError('Failed to fetch')
    }))

    expect(await client.publishLocal()).toEqual({ ok: false, reason: 'offline' })
    expect(calls).toBe(2)
    expect(JSON.parse(localStorage.getItem('oh-content-revs') ?? '{}').landing).toBe(5)
    expect(landing.getState().dirty).toBe(true)
    expect(layout.getState().dirty).toBe(true)
  })

  it('stops on the first document when the session is gone', async () => {
    const { client, layout } = await load()
    layout.getState().toggleHidden('about', 'story')
    const fetchMock = vi.fn(async () => fail(401))
    vi.stubGlobal('fetch', fetchMock)

    expect(await client.publishLocal()).toEqual({ ok: false, reason: 'unauthorized' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('pulls the pages document and clears the working copy', async () => {
    const { client, layout } = await load()
    layout.getState().toggleHidden('about', 'story')
    vi.stubGlobal('fetch', vi.fn(async () => ok({ pages: { body: REMOTE.pages, rev: 7 } })))

    expect((await client.pullServer()).ok).toBe(true)
    expect(layout.getState().layouts.home?.order).toEqual(['faq'])
    expect(layout.getState().dirty).toBe(false)
    expect(JSON.parse(localStorage.getItem('oh-content-revs') ?? '{}').pages).toBe(7)
  })

  it('publishes an edited composition that an anonymous visitor then resolves', async () => {
    const seeded = await load()
    seeded.layout.getState().setOrder('home', ['faq', 'about'])
    seeded.layout.getState().toggleHidden('home', 'showcase')
    const published = seeded.layout.getState().layouts

    // Drive the real API with a fetch-shaped adapter, then simulate a visitor.
    const { createApi } = await import('../backend/server/api')
    const { MemoryStore } = await import('../backend/server/store')
    const { MemoryAccounts } = await import('../backend/server/auth')
    const accounts = new MemoryAccounts()
    await accounts.ensureOperator('operator@school.example', 'a-long-passphrase')
    const handle = createApi({ store: new MemoryStore(), accounts, secureCookies: false })
    const login = await handle({
      method: 'POST', path: '/api/auth/login',
      headers: { 'content-type': 'application/json' },
      body: { email: 'operator@school.example', password: 'a-long-passphrase' },
    })
    const cookie = String(login.headers['set-cookie']).split(';')[0]
    const write = await handle({
      method: 'PUT', path: '/api/admin/documents/pages',
      headers: { 'content-type': 'application/json', cookie },
      body: { body: published, rev: null },
    })
    expect(write.status).toBe(200)

    const visitorStorage = stubStorage()
    vi.stubGlobal('fetch', vi.fn(async () => {
      const response = await handle({ method: 'GET', path: '/api/content', headers: {} })
      return { ok: response.status === 200, status: response.status, json: async () => response.body }
    }))
    const visitor = await load()
    expect(visitorStorage.getItem('oh-page-layout')).toBeNull()
    expect(await visitor.client.loadPublicContent()).toBe(true)

    const resolved = visitor.resolve('home', visitor.layout.getState().layouts)
    expect(resolved.order[0]).toBe('hero')
    expect(resolved.order[1]).toBe('faq')
    expect(resolved.order[2]).toBe('about')
    expect(resolved.hidden).toEqual(['showcase'])
  })
})

describe('login-page world probe', () => {
  it('calls a live API a server and an unreachable one a demo', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ok({})))
    const live = await load()
    expect(await live.client.apiState()).toBe('server')

    // No database behind the API: it answers 503, so the demo gate is the way in.
    vi.stubGlobal('fetch', vi.fn(async () => fail(503)))
    const noDatabase = await load()
    expect(await noDatabase.client.apiState()).toBe('demo')

    // Nothing listening at all.
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    const offline = await load()
    expect(await offline.client.apiState()).toBe('demo')
  })
})
