import { describe, expect, it } from 'vitest'
import { MemoryAccounts, hashPassword, verifyPassword } from '../backend/server/auth'
import { createApi } from '../backend/server/api'
import type { ApiResponse } from '../backend/server/api'
import { MemoryStore } from '../backend/server/store'

const EMAIL = 'operator@school.example'
const PASSWORD = 'a-long-passphrase'

const LANDING = { fr: { 'l.home.showcaseTitle': 'Nos salles' }, en: {}, ar: {} }
const PAGES = { home: { order: ['hero', 'metrics'], hidden: ['faq'] }, chrome: { order: [], hidden: [] } }
const RECORD = {
  id: 'course-a1',
  translations: {
    fr: { title: 'Premiers pas', label: 'A1', summary: 'Bases', body: 'Texte' },
    en: { title: 'First steps', label: 'A1', summary: 'Basics', body: 'Text' },
    ar: { title: 'الخطوات الأولى', label: 'A1', summary: 'الأساس', body: 'نص' },
  },
  imageUrl: 'https://example.com/a.jpg',
  status: 'published',
  rating: 0,
  updatedAt: new Date(0).toISOString(),
}

const json = (cookie?: string) => ({ 'content-type': 'application/json', ...(cookie ? { cookie } : {}) })

async function signedIn() {
  const accounts = new MemoryAccounts()
  await accounts.ensureOperator(EMAIL, PASSWORD)
  const handle = createApi({ store: new MemoryStore(), accounts, secureCookies: false })
  const login = await handle({ method: 'POST', path: '/api/auth/login', headers: json(), body: { email: EMAIL, password: PASSWORD } })
  const cookie = String(login.headers['set-cookie']).split(';')[0]
  return { handle, cookie }
}

describe('password hashing', () => {
  it('verifies a matching password and rejects a wrong one', async () => {
    const stored = await hashPassword(PASSWORD)
    expect(stored.startsWith('v1$')).toBe(true)
    expect(await verifyPassword(PASSWORD, stored)).toBe(true)
    expect(await verifyPassword('almost correct', stored)).toBe(false)
  })

  it('never leaves the password inside the stored string', async () => {
    expect((await hashPassword(PASSWORD)).includes(PASSWORD)).toBe(false)
  })

  it('rejects malformed stored hashes instead of throwing', async () => {
    const malformed = [
      '',
      'v1$salt',
      'v1$salt$abc$extra',
      'v2$salt$' + '0'.repeat(128),
      'v1$$' + '0'.repeat(128),
      'v1$salt$' + '0'.repeat(126),
      'v1$salt$' + 'g'.repeat(128),
      'v1$salt$ABCDEF',
    ]
    for (const stored of malformed) {
      await expect(verifyPassword(PASSWORD, stored), stored).resolves.toBe(false)
    }
  })
})

describe('content api', () => {
  it('refuses anonymous reads and writes', async () => {
    const handle = createApi({ store: new MemoryStore(), accounts: new MemoryAccounts(), secureCookies: false })
    const read = await handle({ method: 'GET', path: '/api/admin/documents', headers: {} })
    expect(read.status).toBe(401)
    const write = await handle({
      method: 'PUT',
      path: '/api/admin/documents/landing',
      headers: json(),
      body: { body: LANDING, rev: null },
    })
    expect(write.status).toBe(401)
  })

  it('rejects a login when no operator has been provisioned', async () => {
    const handle = createApi({ store: new MemoryStore(), accounts: new MemoryAccounts(), secureCookies: false })
    const response = await handle({ method: 'POST', path: '/api/auth/login', headers: json(), body: { email: EMAIL, password: PASSWORD } })
    expect(response.status).toBe(401)
  })

  it('stores a validated document for a signed-in operator', async () => {
    const { handle, cookie } = await signedIn()
    const write = await handle({ method: 'PUT', path: '/api/admin/documents/landing', headers: json(cookie), body: { body: LANDING, rev: null } })
    expect(write.status).toBe(200)
    expect((write.body as { rev: number }).rev).toBe(1)

    const all = await handle({ method: 'GET', path: '/api/admin/documents', headers: { cookie } })
    expect((all.body as any).landing.body).toEqual(LANDING)
  })

  it('stores and publishes the sparse pages document', async () => {
    const { handle, cookie } = await signedIn()
    const write = await handle({
      method: 'PUT', path: '/api/admin/documents/pages',
      headers: json(cookie), body: { body: PAGES, rev: null },
    })
    expect(write.status).toBe(200)
    expect((write.body as { rev: number }).rev).toBe(1)

    const publicView = await handle({ method: 'GET', path: '/api/content', headers: {} })
    expect((publicView.body as Record<string, unknown>).pages).toEqual(PAGES)
  })

  it('rejects malformed page layouts at the trust boundary', async () => {
    const { handle, cookie } = await signedIn()
    const cases = [
      { ghost: { order: [], hidden: [] } },
      { home: { order: [], hidden: [], extra: true } },
      { home: { order: ['Bad_Id'], hidden: [] } },
      { home: { order: Array(41).fill('hero'), hidden: [] } },
      { home: { order: [] } },
    ]
    for (const body of cases) {
      const response = await handle({
        method: 'PUT', path: '/api/admin/documents/pages',
        headers: json(cookie), body: { body, rev: null },
      })
      expect(response.status, JSON.stringify(body)).toBe(422)
    }
  })

  it('enforces revisions on the pages document', async () => {
    const { handle, cookie } = await signedIn()
    const first = await handle({ method: 'PUT', path: '/api/admin/documents/pages', headers: json(cookie), body: { body: PAGES, rev: null } })
    const rev = (first.body as { rev: number }).rev
    const stale = await handle({ method: 'PUT', path: '/api/admin/documents/pages', headers: json(cookie), body: { body: PAGES, rev: rev - 1 } })
    expect(stale.status).toBe(409)
    const current = await handle({ method: 'PUT', path: '/api/admin/documents/pages', headers: json(cookie), body: { body: PAGES, rev } })
    expect(current.status).toBe(200)
  })

  it('accepts bounded uploaded images in the media and landing documents', async () => {
    const { handle, cookie } = await signedIn()
    const image = `data:image/jpeg;base64,${'A'.repeat(400)}`
    const media = [{
      id: 'uploaded-1', url: image, alt: 'Uploaded photo', folder: 'uploads',
      createdAt: new Date(0).toISOString(),
    }]
    expect((await handle({
      method: 'PUT', path: '/api/admin/documents/media',
      headers: json(cookie), body: { body: media, rev: null },
    })).status).toBe(200)
    expect((await handle({
      method: 'PUT', path: '/api/admin/documents/landing',
      headers: json(cookie), body: { body: { fr: { 'hero.0.image': image }, en: {}, ar: {} }, rev: null },
    })).status).toBe(200)

    const bad = await handle({
      method: 'PUT', path: '/api/admin/documents/media',
      headers: json(cookie),
      body: { body: [{ ...media[0], url: 'data:text/html,<script>alert(1)</script>' }], rev: null },
    })
    expect(bad.status).toBe(422)
  })

  it('returns null for pages when the document was never stored', async () => {
    const { handle } = await signedIn()
    const publicView = await handle({ method: 'GET', path: '/api/content', headers: {} })
    expect((publicView.body as Record<string, unknown>).pages).toBeNull()
  })

  it('refuses a form-encoded write, so a cross-site form cannot post content', async () => {
    const { handle, cookie } = await signedIn()
    const response = await handle({
      method: 'PUT',
      path: '/api/admin/documents/landing',
      headers: { cookie, 'content-type': 'application/x-www-form-urlencoded' },
      body: { body: LANDING },
    })
    expect(response.status).toBe(415)
  })

  it('rejects bodies that break the contract', async () => {
    const { handle, cookie } = await signedIn()
    const badLink = await handle({
      method: 'PUT',
      path: '/api/admin/documents/records.courses',
      headers: json(cookie),
      body: { body: [{ ...RECORD, imageUrl: 'javascript:alert(1)' }] },
    })
    expect(badLink.status).toBe(422)

    const badLocale = await handle({
      method: 'PUT',
      path: '/api/admin/documents/landing',
      headers: json(cookie),
      body: { body: { fr: { 'l.home.showcaseTitle': 'x' }, de: {} } },
    })
    expect(badLocale.status).toBe(422)

    const unknown = await handle({
      method: 'PUT',
      path: '/api/admin/documents/secrets',
      headers: json(cookie),
      body: { body: {}, rev: null },
    })
    expect(unknown.status).toBe(404)
  })

  it('answers 409 when the console writes over a newer revision', async () => {
    const { handle, cookie } = await signedIn()
    const first = await handle({ method: 'PUT', path: '/api/admin/documents/landing', headers: json(cookie), body: { body: LANDING, rev: null } })
    expect((first.body as { rev: number }).rev).toBe(1)

    // Claiming the revision that is actually current is the happy path.
    const saved = await handle({ method: 'PUT', path: '/api/admin/documents/landing', headers: json(cookie), body: { body: LANDING, rev: 1 } })
    expect(saved.status).toBe(200)
    expect((saved.body as { rev: number }).rev).toBe(2)

    // A second tab still holding rev 1 is refused instead of overwriting it.
    const stale = await handle({
      method: 'PUT',
      path: '/api/admin/documents/landing',
      headers: json(cookie),
      body: { body: { fr: { 'l.home.showcaseTitle': 'perdu' }, en: {}, ar: {} }, rev: 1 },
    })
    expect(stale.status).toBe(409)

    const blind = await handle({ method: 'PUT', path: '/api/admin/documents/landing', headers: json(cookie), body: { body: LANDING, rev: null } })
    expect((blind.body as { rev: number }).rev).toBe(3)
  })

  it('keeps drafts out of the public projection and refuses retired namespaces', async () => {
    const { handle, cookie } = await signedIn()
    await handle({
      method: 'PUT',
      path: '/api/admin/documents/records.courses',
      headers: json(cookie),
      body: { body: [RECORD, { ...RECORD, id: 'course-a2', status: 'draft' }], rev: null },
    })
    const publicView = await handle({ method: 'GET', path: '/api/content', headers: {} })
    const body = publicView.body as Record<string, unknown>
    expect((body.records as any).courses.map((item: any) => item.id)).toEqual(['course-a1'])
    expect('messages' in body).toBe(false)
    expect('subscribers' in body).toBe(false)

    for (const retired of ['messages', 'subscribers']) {
      const write = await handle({
        method: 'PUT',
        path: `/api/admin/documents/${retired}`,
        headers: json(cookie),
        body: { body: [], rev: null },
      })
      expect(write.status, retired).toBe(404)
    }
  })

  it('clears the session on logout and marks the clearing cookie Secure in production', async () => {
    const { handle, cookie } = await signedIn()
    expect((await handle({ method: 'GET', path: '/api/auth/session', headers: { cookie } })).status).toBe(200)
    const logout = await handle({ method: 'POST', path: '/api/auth/logout', headers: json(cookie) })
    expect(logout.status).toBe(204)
    expect(logout.headers['set-cookie']).toContain('Max-Age=0')
    expect((await handle({ method: 'GET', path: '/api/auth/session', headers: { cookie } })).status).toBe(401)

    const accounts = new MemoryAccounts()
    await accounts.ensureOperator(EMAIL, PASSWORD)
    const secure = createApi({ store: new MemoryStore(), accounts, secureCookies: true })
    const login = await secure({ method: 'POST', path: '/api/auth/login', headers: json(), body: { email: EMAIL, password: PASSWORD } })
    expect(String(login.headers['set-cookie'])).toContain('; Secure')
    const secureCookie = String(login.headers['set-cookie']).split(';')[0]
    const secureLogout = await secure({ method: 'POST', path: '/api/auth/logout', headers: json(secureCookie) })
    expect(secureLogout.headers['set-cookie']).toContain('; Secure')
  })

  it('requires a JSON content type for login and logout', async () => {
    const accounts = new MemoryAccounts()
    await accounts.ensureOperator(EMAIL, PASSWORD)
    const handle = createApi({ store: new MemoryStore(), accounts, secureCookies: false })

    const formLogin = await handle({
      method: 'POST', path: '/api/auth/login',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: { email: EMAIL, password: PASSWORD },
    })
    expect(formLogin.status).toBe(415)

    const bareLogout = await handle({ method: 'POST', path: '/api/auth/logout', headers: {} })
    expect(bareLogout.status).toBe(415)

    const formLogout = await handle({
      method: 'POST', path: '/api/auth/logout',
      headers: { 'content-type': 'text/plain' },
    })
    expect(formLogout.status).toBe(415)
  })

  it('serves public content with a short CDN cache and never exposes the media library', async () => {
    const { handle, cookie } = await signedIn()
    const image = `data:image/jpeg;base64,${'A'.repeat(400)}`
    const media = [{
      id: 'uploaded-1', url: image, alt: 'Uploaded photo', folder: 'uploads',
      createdAt: new Date(0).toISOString(),
    }]
    expect((await handle({
      method: 'PUT', path: '/api/admin/documents/media',
      headers: json(cookie), body: { body: media, rev: null },
    })).status).toBe(200)

    const publicView = await handle({ method: 'GET', path: '/api/content', headers: {} })
    const body = publicView.body as Record<string, unknown>
    expect('media' in body).toBe(false)
    expect(publicView.headers['cache-control']).toBe('public, max-age=0, s-maxage=60, stale-while-revalidate=300')

    // The console still reads the media document through the authenticated endpoint.
    const admin = await handle({ method: 'GET', path: '/api/admin/documents', headers: { cookie } })
    expect(admin.headers['cache-control']).toBe('no-store')
    expect((admin.body as any).media.body).toEqual(media)
  })

  it('stops an endless password guess', async () => {
    const handle = createApi({ store: new MemoryStore(), accounts: new MemoryAccounts(), secureCookies: false })
    let last: ApiResponse | undefined
    for (let attempt = 0; attempt < 12; attempt += 1) {
      last = await handle({ method: 'POST', path: '/api/auth/login', headers: json(), body: { email: EMAIL, password: `wrong${attempt}` } })
    }
    expect(last?.status).toBe(429)
  })

  it('throttles per client address so one attacker cannot lock the operator out elsewhere', async () => {
    const accounts = new MemoryAccounts()
    await accounts.ensureOperator(EMAIL, PASSWORD)
    const handle = createApi({ store: new MemoryStore(), accounts, secureCookies: false })
    const from = (ip: string) => ({ 'content-type': 'application/json', 'x-forwarded-for': `${ip}, 10.0.0.1` })

    for (let attempt = 0; attempt < 8; attempt += 1) {
      const response = await handle({ method: 'POST', path: '/api/auth/login', headers: from('203.0.113.1'), body: { email: EMAIL, password: `wrong${attempt}` } })
      expect(response.status).toBe(401)
    }
    // The attacker is now locked out for this email.
    expect((await handle({ method: 'POST', path: '/api/auth/login', headers: from('203.0.113.1'), body: { email: EMAIL, password: PASSWORD } })).status).toBe(429)
    // The real operator, on another address, still gets in with the right password.
    const operator = await handle({ method: 'POST', path: '/api/auth/login', headers: from('198.51.100.7'), body: { email: EMAIL, password: PASSWORD } })
    expect(operator.status).toBe(200)
    expect(operator.headers['set-cookie']).toContain('oh_session=')
  })

  it('caps failures per address even when the guesses spray many emails', async () => {
    const handle = createApi({ store: new MemoryStore(), accounts: new MemoryAccounts(), secureCookies: false })
    const headers = { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.9' }

    for (let attempt = 0; attempt < 40; attempt += 1) {
      const response = await handle({
        method: 'POST', path: '/api/auth/login', headers,
        body: { email: `guess-${attempt}@school.example`, password: 'wrong-password' },
      })
      expect(response.status, `attempt ${attempt}`).toBe(401)
    }
    // Any further attempt from that address is refused, even with a fresh email.
    const blocked = await handle({
      method: 'POST', path: '/api/auth/login', headers,
      body: { email: 'fresh-address@school.example', password: 'wrong-password' },
    })
    expect(blocked.status).toBe(429)
    // Another address is untouched by that bucket.
    const other = await handle({
      method: 'POST', path: '/api/auth/login',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.8' },
      body: { email: 'fresh-address@school.example', password: 'wrong-password' },
    })
    expect(other.status).toBe(401)
  })

  it('never locks out an operator who keeps signing in correctly', async () => {
    const accounts = new MemoryAccounts()
    await accounts.ensureOperator(EMAIL, PASSWORD)
    const handle = createApi({ store: new MemoryStore(), accounts, secureCookies: false })
    for (let attempt = 0; attempt < 12; attempt += 1) {
      expect((await handle({ method: 'POST', path: '/api/auth/login', headers: json(), body: { email: EMAIL, password: PASSWORD } })).status).toBe(200)
    }
    // Failures from an earlier burst must not carry over once a login succeeds.
    await handle({ method: 'POST', path: '/api/auth/login', headers: json(), body: { email: EMAIL, password: 'nope' } })
    expect((await handle({ method: 'POST', path: '/api/auth/login', headers: json(), body: { email: EMAIL, password: PASSWORD } })).status).toBe(200)
  })
})

const databaseUrl = process.env.TEST_DATABASE_URL
// Refuses to point at anything but a local database: this suite writes, and a
// mistyped TEST_DATABASE_URL must not be able to reach a real deployment.
const localDatabase = databaseUrl && /@(localhost|127\.0\.0\.1|:\d)/.test(databaseUrl) ? databaseUrl : null
describe.skipIf(!localDatabase)('postgres-backed api', () => {
  it('applies the schema, round-trips JSONB and enforces revisions', async () => {
    const { initSchema, createPostgresStores } = await import('../backend/server/postgres')
    const stores = createPostgresStores(localDatabase!)
    try {
      await initSchema(stores.db)
      await stores.accounts.ensureOperator(EMAIL, PASSWORD)
      const handle = createApi({ store: stores.store, accounts: stores.accounts, secureCookies: false })
      const login = await handle({ method: 'POST', path: '/api/auth/login', headers: json(), body: { email: EMAIL, password: PASSWORD } })
      expect(login.status).toBe(200)
      const cookie = String(login.headers['set-cookie']).split(';')[0]

      const write = await handle({ method: 'PUT', path: '/api/admin/documents/landing', headers: json(cookie), body: { body: LANDING, rev: null } })
      expect(write.status).toBe(200)

      const records = await handle({ method: 'PUT', path: '/api/admin/documents/records.courses', headers: json(cookie), body: { body: [RECORD], rev: null } })
      expect(records.status).toBe(200)

      const publicView = await handle({ method: 'GET', path: '/api/content', headers: {} })
      expect((publicView.body as any).records.courses[0].translations.fr.title).toBe('Premiers pas')
      expect((publicView.body as any).landing.fr['l.home.showcaseTitle']).toBe('Nos salles')

      // Revisions are read, not assumed: the table may already hold earlier runs.
      const current = await stores.store.read('landing')
      const saved = await handle({ method: 'PUT', path: '/api/admin/documents/landing', headers: json(cookie), body: { body: LANDING, rev: current!.rev } })
      expect((saved.body as { rev: number }).rev).toBe(current!.rev + 1)

      const stale = await handle({ method: 'PUT', path: '/api/admin/documents/landing', headers: json(cookie), body: { body: LANDING, rev: current!.rev } })
      expect(stale.status).toBe(409)

      const anonymous = await handle({ method: 'PUT', path: '/api/admin/documents/landing', headers: json(), body: { body: LANDING, rev: null } })
      expect(anonymous.status).toBe(401)

      const expired = await handle({ method: 'GET', path: '/api/auth/session', headers: { cookie: 'oh_session=not-a-real-token' } })
      expect(expired.status).toBe(401)
    } finally {
      await stores.close()
    }
  })
})
