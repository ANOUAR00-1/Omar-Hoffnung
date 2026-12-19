import { createApi } from './api'
import type { ApiRequest, ApiResponse } from './api'
import { initSchema, createPostgresStores } from './postgres'
import { LocalDatabase } from './localStore'

/**
 * One runtime per function instance.
 *
 * The pool and the schema are built on the first request and reused, because a
 * serverless function handles many requests in one warm instance and opening a
 * pool per request exhausts the database connection limit almost immediately.
 */

export type Runtime = { handle: (request: ApiRequest) => Promise<ApiResponse> }

let runtime: Runtime | null | undefined

const notConfigured = (): ApiResponse => ({
  status: 503,
  headers: { 'content-type': 'application/json' },
  body: { error: 'content-api-not-configured', hint: 'Set DATABASE_URL (or POSTGRES_URL) on the deployment.' },
})

function connectionString(): string | null {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.PG_DATABASE_URL || null
}

/**
 * The schema is applied over a direct connection when one is published.
 * Neon hands out a pooled endpoint for query traffic; DDL through PgBouncer in
 * transaction mode is not something to rely on.
 */
function directConnectionString(): string | null {
  return process.env.DATABASE_URL_UNPOOLED || connectionString()
}

/**
 * `LOCAL_CONTENT_STORE=true` forces the file-backed store even when a
 * database URL is configured — that is how a developer with Neon set up can
 * still work on the console locally, against `backend/.local/state.json`.
 *
 * Production deployments ignore it: a stray variable copied from a local
 * `.env` must not swap the launched site onto an ephemeral file store.
 */
export function localModeEnabled(): boolean {
  if (process.env.LOCAL_CONTENT_STORE !== 'true') return false
  if (process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production') return false
  return true
}

/**
 * No database, but a seeded local file store: the console still gets a real
 * session, a real operator account and real publishing — against
 * `backend/.local/state.json`. Without that file the API stays unconfigured
 * (503), which is what keeps the browser-only demo gate meaningful.
 */
function createLocalRuntime(): Runtime {
  const database = LocalDatabase.open()
  let api: ((request: ApiRequest) => Promise<ApiResponse>) | null = null
  return {
    handle: async (request) => {
      const local = await database
      if (!(await local.hasState())) return notConfigured()
      if (!api) {
        api = createApi({
          store: local.store,
          accounts: local.accounts,
          secureCookies: process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production',
        })
      }
      return api(request)
    },
  }
}

function createPostgresRuntime(url: string): Runtime {
  const stores = createPostgresStores(url)
  const direct = directConnectionString()
  const schemaUrl = direct && direct !== url ? direct : null
  const api = createApi({
    store: stores.store,
    accounts: stores.accounts,
    secureCookies: process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production',
  })

  // Additive and idempotent, so a fresh Vercel Postgres works without a
  // separate release step. The DDL is awaited before the handler runs: a
  // fire-and-forget init lets the first requests on a fresh database hit
  // missing tables. A failed attempt is forgotten so the next request retries
  // instead of caching the error for the life of the instance.
  let schemaReady: Promise<void> | null = null
  const ensureSchema = (): Promise<void> => {
    if (!schemaReady) {
      const attempt = (async () => {
        if (schemaUrl) {
          const schemaStores = createPostgresStores(schemaUrl)
          try {
            await initSchema(schemaStores.db)
          } finally {
            await schemaStores.close()
          }
          return
        }
        await initSchema(stores.db)
      })()
      schemaReady = attempt
      attempt.catch((error) => {
        console.error('schema init failed', error)
        if (schemaReady === attempt) schemaReady = null
      })
    }
    return schemaReady
  }

  return {
    handle: async (request) => {
      await ensureSchema()
      return api(request)
    },
  }
}

export function getRuntime(): Runtime | null {
  if (runtime !== undefined) return runtime
  const url = connectionString()
  if (!url || localModeEnabled()) {
    runtime = createLocalRuntime()
    return runtime
  }
  runtime = createPostgresRuntime(url)
  return runtime
}
export function resetRuntimeForTests() {
  runtime = undefined
}
