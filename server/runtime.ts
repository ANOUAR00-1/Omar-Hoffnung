import { createApi } from './api'
import type { ApiRequest, ApiResponse } from './api'
import { initSchema, createPostgresStores } from './postgres'

/**
 * One runtime per function instance.
 *
 * The pool and the schema are built on the first request and reused, because a
 * serverless function handles many requests in one warm instance and opening a
 * pool per request exhausts the database connection limit almost immediately.
 */

export type Runtime = { handle: (request: ApiRequest) => Promise<ApiResponse> }

let runtime: Runtime | null | undefined

function connectionString(): string | null {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.PG_DATABASE_URL || null
}

export function getRuntime(): Runtime | null {
  if (runtime !== undefined) return runtime
  const url = connectionString()
  if (!url) {
    runtime = null
    return null
  }
  const stores = createPostgresStores(url)
  // Additive and idempotent, so a fresh Vercel Postgres works without a
  // separate release step. The scripts remain the way to create an operator.
  void initSchema(stores.db).catch((error) => console.error('schema init failed', error))
  runtime = {
    handle: createApi({
      store: stores.store,
      accounts: stores.accounts,
      secureCookies: process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production',
    }),
  }
  return runtime
}

export function resetRuntimeForTests() {
  runtime = undefined
}
