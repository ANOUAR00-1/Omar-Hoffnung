import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  initSchema: vi.fn(),
  createPostgresStores: vi.fn(),
}))

vi.mock('../backend/server/postgres', () => mocks)

import { getRuntime, localModeEnabled, resetRuntimeForTests } from '../backend/server/runtime'

const readAll = vi.fn(async () => ({}))
let closeCount = 0

beforeEach(() => {
  vi.stubEnv('DATABASE_URL', 'postgres://user:pass@localhost:5432/test')
  vi.stubEnv('POSTGRES_URL', '')
  vi.stubEnv('PG_DATABASE_URL', '')
  vi.stubEnv('DATABASE_URL_UNPOOLED', '')
  vi.stubEnv('LOCAL_CONTENT_STORE', '')
  resetRuntimeForTests()
  closeCount = 0
  readAll.mockClear()
  mocks.initSchema.mockReset()
  mocks.createPostgresStores.mockReset()
  mocks.createPostgresStores.mockImplementation(() => ({
    db: { query: vi.fn(async () => ({ rows: [], rowCount: 0 })) },
    store: { readAll, read: vi.fn(), write: vi.fn(), close: vi.fn() },
    accounts: {
      authenticate: vi.fn(async () => false),
      readSession: vi.fn(async () => null),
      createSession: vi.fn(async () => ({ token: 't', expiresAt: 0 })),
      deleteSession: vi.fn(async () => {}),
      close: vi.fn(async () => {}),
    },
    close: vi.fn(async () => { closeCount += 1 }),
  }))
})

afterEach(() => {
  vi.unstubAllEnvs()
  resetRuntimeForTests()
  vi.restoreAllMocks()
})

describe('postgres runtime', () => {
  it('waits for the schema before the first request and runs it only once', async () => {
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => { release = resolve })
    mocks.initSchema.mockReturnValueOnce(gate)

    const runtime = getRuntime()
    expect(runtime).not.toBeNull()

    const first = runtime!.handle({ method: 'GET', path: '/api/content', headers: {} })
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(readAll).not.toHaveBeenCalled()

    release()
    expect((await first).status).toBe(200)
    expect(readAll).toHaveBeenCalledTimes(1)
    expect(mocks.initSchema).toHaveBeenCalledTimes(1)

    expect((await runtime!.handle({ method: 'GET', path: '/api/content', headers: {} })).status).toBe(200)
    expect(readAll).toHaveBeenCalledTimes(2)
    expect(mocks.initSchema).toHaveBeenCalledTimes(1)
  })

  it('surfaces a schema failure to the request and retries on the next one', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    mocks.initSchema
      .mockRejectedValueOnce(new Error('relation "content_document" does not exist'))
      .mockResolvedValue(undefined)

    const runtime = getRuntime()!
    await expect(runtime.handle({ method: 'GET', path: '/api/content', headers: {} })).rejects.toThrow('relation')
    expect(readAll).not.toHaveBeenCalled()
    expect(errorSpy).toHaveBeenCalled()

    const second = await runtime.handle({ method: 'GET', path: '/api/content', headers: {} })
    expect(second.status).toBe(200)
    expect(mocks.initSchema).toHaveBeenCalledTimes(2)
  })

  it('ignores LOCAL_CONTENT_STORE in production deployments', async () => {
    vi.stubEnv('LOCAL_CONTENT_STORE', 'true')
    vi.stubEnv('VERCEL_ENV', 'production')
    expect(localModeEnabled()).toBe(false)

    const runtime = getRuntime()!
    expect((await runtime.handle({ method: 'GET', path: '/api/content', headers: {} })).status).toBe(200)
    // The database runtime was chosen, not the local file store.
    expect(mocks.createPostgresStores).toHaveBeenCalled()
  })

  it('ignores LOCAL_CONTENT_STORE when NODE_ENV is production', () => {
    vi.stubEnv('LOCAL_CONTENT_STORE', 'true')
    vi.stubEnv('VERCEL_ENV', '')
    vi.stubEnv('NODE_ENV', 'production')
    expect(localModeEnabled()).toBe(false)
  })

  it('still allows the local store outside production', () => {
    vi.stubEnv('LOCAL_CONTENT_STORE', 'true')
    vi.stubEnv('VERCEL_ENV', '')
    vi.stubEnv('NODE_ENV', 'development')
    expect(localModeEnabled()).toBe(true)
    vi.stubEnv('LOCAL_CONTENT_STORE', '')
    expect(localModeEnabled()).toBe(false)
  })

  it('runs the schema on the direct connection when one is published, then closes it', async () => {
    vi.stubEnv('DATABASE_URL_UNPOOLED', 'postgres://user:pass@localhost:5432/test?direct=1')
    mocks.initSchema.mockResolvedValue(undefined)

    const runtime = getRuntime()!
    expect((await runtime.handle({ method: 'GET', path: '/api/content', headers: {} })).status).toBe(200)
    expect(mocks.createPostgresStores).toHaveBeenCalledTimes(2)
    expect(mocks.createPostgresStores.mock.calls[1]?.[0]).toContain('direct=1')
    expect(closeCount).toBe(1)
  })
})
