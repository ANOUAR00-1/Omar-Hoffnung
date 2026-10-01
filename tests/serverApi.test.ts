import { describe, expect, it } from 'vitest'
import { MemoryAccounts, hashPassword, verifyPassword } from '../server/auth'
import { createApi } from '../server/api'
import type { ApiResponse } from '../server/api'
import { MemoryStore } from '../server/store'

const EMAIL = 'operator@school.example'
const PASSWORD = 'a-long-passphrase'

const LANDING = { fr: { 'l.home.showcaseTitle': 'Nos salles' }, en: {}, ar: {} }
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

  it('keeps drafts, inbox and subscribers out of the public projection', async () => {
    const { handle, cookie } = await signedIn()
    await handle({
      method: 'PUT',
      path: '/api/admin/documents/records.courses',
      headers: json(cookie),
      body: { body: [RECORD, { ...RECORD, id: 'course-a2', status: 'draft' }], rev: null },
    })
    await handle({
      method: 'PUT',
      path: '/api/admin/documents/messages',
      headers: json(cookie),
      body: { body: [{ id: 'm1', name: 'A', email: 'a@b.co', phone: '', subject: '', message: 'hello', createdAt: 'now' }], rev: null },
    })
    const publicView = await handle({ method: 'GET', path: '/api/content', headers: {} })
    const body = publicView.body as Record<string, unknown>
    expect((body.records as any).courses.map((item: any) => item.id)).toEqual(['course-a1'])
    expect('messages' in body).toBe(false)
    expect('subscribers' in body).toBe(false)
  })

  it('clears the session on logout', async () => {
    const { handle, cookie } = await signedIn()
    expect((await handle({ method: 'GET', path: '/api/auth/session', headers: { cookie } })).status).toBe(200)
    await handle({ method: 'POST', path: '/api/auth/logout', headers: { cookie } })
    expect((await handle({ method: 'GET', path: '/api/auth/session', headers: { cookie } })).status).toBe(401)
  })

  it('stops an endless password guess', async () => {
    const handle = createApi({ store: new MemoryStore(), accounts: new MemoryAccounts(), secureCookies: false })
    let last: ApiResponse | undefined
    for (let attempt = 0; attempt < 12; attempt += 1) {
      last = await handle({ method: 'POST', path: '/api/auth/login', headers: json(), body: { email: EMAIL, password: `wrong${attempt}` } })
    }
    expect(last?.status).toBe(429)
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
    const { initSchema, createPostgresStores } = await import('../server/postgres')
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
