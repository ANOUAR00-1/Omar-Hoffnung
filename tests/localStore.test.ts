import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/**
 * The local, no-database store.
 *
 * It is what lets the console be worked on without Neon, so the rules that
 * matter are the same ones the database has: revisions (and the conflicts they
 * cause), a hashed password, and a session that survives a restart.
 */

let directory = ''
let file = ''

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'oh-local-store-'))
  file = join(directory, 'state.json')
  process.env.LOCAL_STATE_FILE = file
  delete process.env.DATABASE_URL
  delete process.env.POSTGRES_URL
  delete process.env.PG_DATABASE_URL
  delete process.env.LOCAL_CONTENT_STORE
})

afterEach(async () => {
  delete process.env.LOCAL_STATE_FILE
  if (directory) await rm(directory, { recursive: true, force: true })
})

async function load() {
  vi.resetModules()
  const store = await import('../backend/server/localStore')
  return store
}

describe('local content store', () => {
  it('is empty until it is seeded, and writes the file itself', async () => {
    const { LocalDatabase } = await load()
    const database = await LocalDatabase.open(file)
    expect(await database.hasState()).toBe(false)
    expect(await database.store.read('landing')).toBeNull()

    const written = await database.store.write('landing', { fr: {}, en: {}, ar: {} }, null)
    expect(written).toEqual({ rev: 1 })
    expect(await database.hasState()).toBe(true)

    const stored = JSON.parse(await readFile(file, 'utf8'))
    expect(stored.documents.landing.rev).toBe(1)
  })

  it('counts revisions and refuses a write against a stale one', async () => {
    const { LocalDatabase } = await load()
    const database = await LocalDatabase.open(file)
    await database.store.write('landing', { fr: { a: '1' } }, null)
    const second = await database.store.write('landing', { fr: { a: '2' } }, 1)
    expect(second).toEqual({ rev: 2 })
    expect(await database.store.write('landing', { fr: { a: '3' } }, 1)).toBe('conflict')
    expect((await database.store.read('landing'))?.body).toEqual({ fr: { a: '2' } })
  })

  it('re-reads the file so a seeder and a running server agree', async () => {
    const { LocalDatabase } = await load()
    const server = await LocalDatabase.open(file)
    const seeder = await LocalDatabase.open(file)
    await seeder.store.write('media', [{ id: 'a' }], null)
    expect((await server.store.read('media'))?.body).toEqual([{ id: 'a' }])
  })

  it('keeps the operator password hashed and sessions addressable', async () => {
    const { LocalDatabase } = await load()
    const database = await LocalDatabase.open(file)
    expect(await database.accounts.ensureOperator('Admin@School.Example', 'a-long-passphrase')).toBe('created')
    expect(await database.accounts.ensureOperator('admin@school.example', 'a-long-passphrase')).toBe('exists')
    expect(await database.accounts.ensureOperator('admin@school.example', 'another-passphrase')).toBe('wrong-password')
    expect(await database.accounts.authenticate('admin@school.example', 'a-long-passphrase')).toBe(true)
    expect(await database.accounts.authenticate('admin@school.example', 'nope')).toBe(false)

    const stored = JSON.parse(await readFile(file, 'utf8'))
    expect(stored.operators['admin@school.example']).not.toContain('a-long-passphrase')
    expect(Object.keys(stored.sessions)).toHaveLength(0)

    const session = await database.accounts.createSession('admin@school.example')
    expect((await database.accounts.readSession(session.token))?.email).toBe('admin@school.example')
    const reopened = await LocalDatabase.open(file)
    expect((await reopened.accounts.readSession(session.token))?.email).toBe('admin@school.example')
    await database.accounts.deleteSession(session.token)
    expect(await database.accounts.readSession(session.token)).toBeNull()
  })

  it('rotates the password and drops the sessions it was leaked with', async () => {
    const { LocalDatabase } = await load()
    const database = await LocalDatabase.open(file)
    expect(await database.accounts.setOperatorPassword('admin@school.example', 'a-long-passphrase')).toBe('created')
    const session = await database.accounts.createSession('admin@school.example')
    expect((await database.accounts.readSession(session.token))?.email).toBe('admin@school.example')

    expect(await database.accounts.setOperatorPassword('admin@school.example', 'a-brand-new-passphrase')).toBe('rotated')
    expect(await database.accounts.authenticate('admin@school.example', 'a-long-passphrase')).toBe(false)
    expect(await database.accounts.authenticate('admin@school.example', 'a-brand-new-passphrase')).toBe(true)
    expect(await database.accounts.readSession(session.token)).toBeNull()
  })
})

describe('account rotation', () => {
  it('rotates in the in-memory accounts too', async () => {
    vi.resetModules()
    const { MemoryAccounts } = await import('../backend/server/auth')
    const accounts = new MemoryAccounts()
    expect(await accounts.ensureOperator('admin@school.example', 'a-long-passphrase')).toBe('created')
    const session = await accounts.createSession('admin@school.example')
    expect(await accounts.setOperatorPassword('admin@school.example', 'a-brand-new-passphrase')).toBe('rotated')
    expect(await accounts.authenticate('admin@school.example', 'a-long-passphrase')).toBe(false)
    expect(await accounts.authenticate('admin@school.example', 'a-brand-new-passphrase')).toBe(true)
    expect(await accounts.readSession(session.token)).toBeNull()
  })
})

describe('runtime without a database', () => {
  it('answers 503 until the local store is seeded', async () => {
    const { resetRuntimeForTests, getRuntime } = await import('../backend/server/runtime')
    resetRuntimeForTests()
    const runtime = getRuntime()
    const response = await runtime!.handle({ method: 'GET', path: '/api/content', headers: {}, body: undefined })
    expect(response.status).toBe(503)
    resetRuntimeForTests()
  })

  it('serves the local store, operator and all', async () => {
    const { LocalDatabase } = await load()
    const database = await LocalDatabase.open(file)
    await database.store.write('landing', { fr: {}, en: {}, ar: {} }, null)
    await database.accounts.ensureOperator('admin@school.example', 'a-long-passphrase')

    const { resetRuntimeForTests, getRuntime } = await import('../backend/server/runtime')
    resetRuntimeForTests()
    const runtime = getRuntime()!

    const content = await runtime.handle({ method: 'GET', path: '/api/content', headers: {}, body: undefined })
    expect(content.status).toBe(200)

    const login = await runtime.handle({
      method: 'POST',
      path: '/api/auth/login',
      headers: { 'content-type': 'application/json' },
      body: { email: 'admin@school.example', password: 'a-long-passphrase' },
    })
    expect(login.status).toBe(200)
    expect(String(login.headers['set-cookie'])).toContain('oh_session=')

    const refused = await runtime.handle({
      method: 'POST',
      path: '/api/auth/login',
      headers: { 'content-type': 'application/json' },
      body: { email: 'admin@school.example', password: 'wrong-password' },
    })
    expect(refused.status).toBe(401)
    resetRuntimeForTests()
  })

  it('uses the local store even when a database URL is configured', async () => {
    process.env.DATABASE_URL = 'postgres://not-a-real-database/nope'
    process.env.LOCAL_CONTENT_STORE = 'true'
    const { LocalDatabase } = await load()
    const database = await LocalDatabase.open(file)
    await database.store.write('landing', { fr: {}, en: {}, ar: {} }, null)

    const { resetRuntimeForTests, getRuntime } = await import('../backend/server/runtime')
    resetRuntimeForTests()
    const runtime = getRuntime()!
    const content = await runtime.handle({ method: 'GET', path: '/api/content', headers: {}, body: undefined })
    expect(content.status).toBe(200)
    resetRuntimeForTests()
    delete process.env.DATABASE_URL
    delete process.env.LOCAL_CONTENT_STORE
  })
})
