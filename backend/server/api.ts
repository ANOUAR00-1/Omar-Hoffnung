import { verifyPassword } from './auth'
import type { AccountStore, Session } from './auth'
import { SESSION_COOKIE, clearSessionCookie, readSessionCookie, sessionCookie } from './auth'
import { documentKeys, isDocumentKey, projectPublic, validateDocument } from './documents'
import type { DocumentKey } from './documents'
import type { ContentStore } from './store'

/**
 * The console's server, as a pure function.
 *
 * Handlers take a plain request and return a plain response, so the same code
 * runs behind a Vercel function, behind node's http server in development, and
 * inside a test with no socket at all. Nothing here trusts the browser: every
 * document is validated on the way in, and the public endpoint projects only
 * what a visitor is allowed to see.
 */

export type ApiRequest = {
  method: string
  path: string
  headers: Record<string, string>
  body?: unknown
}

export type ApiResponse = { status: number; headers: Record<string, string>; body: unknown }

const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }

/**
 * Published content changes only when the operator publishes. A short CDN
 * cache absorbs the traffic spike after a launch while still letting a publish
 * reach visitors within a minute; the stale window keeps repeat visits fast.
 */
const CONTENT_CACHE_CONTROL = 'public, max-age=0, s-maxage=60, stale-while-revalidate=300'

const respond = (status: number, body: unknown, headers: Record<string, string> = {}): ApiResponse => ({
  status,
  headers: { ...JSON_HEADERS, ...headers },
  body,
})

/** A fixed hash so a wrong email costs the same time as a wrong password. */
const DUMMY_HASH = 'v1$0000$' + '0'.repeat(128)

/** Failed sign-ins allowed per (client address, email) inside the window. */
const MAX_ATTEMPTS = 8
/** Failed sign-ins allowed from one address across any email, so spraying is slow too. */
const MAX_ADDRESS_ATTEMPTS = 40
const WINDOW_MS = 1000 * 60 * 15
/** Hard cap on throttle entries, so a flood of distinct keys cannot grow memory without bound. */
const MAX_TRACKED_KEYS = 10_000

/** Case-insensitive header lookup: dev/test callers do not always lower-case keys. */
const header = (headers: Record<string, string>, name: string) => {
  const lower = name.toLowerCase()
  if (lower in headers) return headers[lower]
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === lower) return value
  }
  return ''
}

/**
 * The caller's address as the hosting proxy reports it. Vercel sets
 * `x-forwarded-for` / `x-real-ip` at the edge; local development has neither,
 * so every local caller shares one bucket.
 */
const clientAddress = (headers: Record<string, string>) => {
  const forwarded = header(headers, 'x-forwarded-for').split(',')[0]?.trim()
  const realIp = header(headers, 'x-real-ip').trim()
  return (forwarded || realIp || 'local').slice(0, 64) || 'local'
}

type ApiOptions = {
  store: ContentStore
  accounts: AccountStore
  /** HTTPS is assumed in production; local development serves plain http. */
  secureCookies?: boolean
}

export function createApi({ store, accounts, secureCookies = true }: ApiOptions) {
  const failures = new Map<string, { count: number; first: number }>()

  /**
   * Only failed attempts count. A lockout that also punishes successful
   * sign-ins would lock the school's own operator out of their console on an
   * ordinary busy day.
   *
   * Keys are scoped to the client address for the per-email bucket so a
   * stranger guessing at the operator's email cannot lock the operator out
   * from another address; the per-address bucket stops one caller from
   * spraying many emails.
   */
  const blocked = (key: string, limit: number) => {
    const entry = failures.get(key)
    return !!entry && entry.count >= limit && Date.now() - entry.first < WINDOW_MS
  }

  const pruneExpired = (now: number) => {
    for (const [key, entry] of failures) {
      if (now - entry.first > WINDOW_MS) failures.delete(key)
    }
  }

  const recordFailure = (key: string) => {
    const now = Date.now()
    const entry = failures.get(key)
    if (entry && now - entry.first <= WINDOW_MS) {
      entry.count += 1
      return
    }
    if (failures.size >= MAX_TRACKED_KEYS) {
      pruneExpired(now)
      if (failures.size >= MAX_TRACKED_KEYS) {
        // Still full of live entries: drop the oldest one. The map stays
        // bounded instead of growing with every new address or email.
        let oldestKey: string | null = null
        let oldestFirst = Infinity
        for (const [key, value] of failures) {
          if (value.first < oldestFirst) {
            oldestFirst = value.first
            oldestKey = key
          }
        }
        if (oldestKey !== null) failures.delete(oldestKey)
      }
    }
    failures.set(key, { count: 1, first: now })
  }

  const operator = async (headers: Record<string, string>): Promise<Session | null> => {
    const token = readSessionCookie(header(headers, 'cookie'))
    return token ? accounts.readSession(token) : null
  }

  /**
   * Writes and sign-in/out need a JSON content type. SameSite=Lax already stops
   * a cross-site form from sending the session cookie; this stops the ones
   * that could, and applies to the auth POSTs as well as document writes.
   */
  const isJsonWrite = (headers: Record<string, string>) =>
    header(headers, 'content-type').toLowerCase().includes('application/json')

  return async function handle(request: ApiRequest): Promise<ApiResponse> {
    const { method, path, headers, body } = request
    const cookieFlags = { secure: secureCookies, maxAge: 60 * 60 * 12 }

    if (path === '/api/content' && method === 'GET') {
      const docs = await store.readAll(documentKeys)
      const plain: Partial<Record<DocumentKey, unknown>> = {}
      for (const key of documentKeys) {
        if (docs[key]) plain[key] = docs[key]!.body
      }
      return respond(200, projectPublic(plain), { 'cache-control': CONTENT_CACHE_CONTROL })
    }

    if (path === '/api/auth/login' && method === 'POST') {
      if (!isJsonWrite(headers)) return respond(415, { error: 'expected application/json' })
      const email = typeof body === 'object' && body !== null ? String((body as any).email ?? '') : ''
      const password = typeof body === 'object' && body !== null ? String((body as any).password ?? '') : ''
      if (!email || !password) return respond(400, { error: 'email and password are required' })
      const address = clientAddress(headers)
      const key = `login:${address}:${email.toLowerCase()}`
      const addressKey = `address:${address}`
      if (blocked(key, MAX_ATTEMPTS) || blocked(addressKey, MAX_ADDRESS_ATTEMPTS)) {
        return respond(429, { error: 'Trop de tentatives. Réessayez dans quelques minutes.' })
      }

      const stored = await accounts.authenticate(email, password)
      if (!stored) {
        recordFailure(key)
        recordFailure(addressKey)
        await verifyPassword(password, DUMMY_HASH).catch(() => false)
        return respond(401, { error: 'Identifiants incorrects.' })
      }
      failures.delete(key)
      failures.delete(addressKey)
      const session = await accounts.createSession(email)
      return respond(200, { email: email.toLowerCase() }, { 'set-cookie': sessionCookie(session.token, cookieFlags) })
    }

    if (path === '/api/auth/logout' && method === 'POST') {
      if (!isJsonWrite(headers)) return respond(415, { error: 'expected application/json' })
      const token = readSessionCookie(header(headers, 'cookie'))
      if (token) await accounts.deleteSession(token)
      return respond(204, null, { 'set-cookie': clearSessionCookie(cookieFlags.secure) })
    }

    if (path === '/api/auth/session' && method === 'GET') {
      const current = await operator(headers)
      return current ? respond(200, { email: current.email }) : respond(401, { error: 'signed-out' })
    }

    if (path === '/api/admin/documents' && method === 'GET') {
      if (!(await operator(headers))) return respond(401, { error: 'signed-out' })
      const docs = await store.readAll(documentKeys)
      return respond(200, docs)
    }

    const documentPath = /^\/api\/admin\/documents\/([a-z.]+)$/.exec(path)
    if (documentPath && method === 'PUT') {
      if (!(await operator(headers))) return respond(401, { error: 'signed-out' })
      if (!isJsonWrite(headers)) return respond(415, { error: 'expected application/json' })
      const key = documentPath[1]
      if (!isDocumentKey(key)) return respond(404, { error: 'unknown document' })

      const payload = body as { body?: unknown; rev?: number | null } | null
      const result = validateDocument(key, payload?.body)
      if (!result.success) {
        return respond(422, { error: 'invalid-document', issues: result.error.issues.slice(0, 12).map((issue) => ({ path: issue.path.join('.'), message: issue.message })) })
      }
      const rev = typeof payload?.rev === 'number' ? payload.rev : null
      const written = await store.write(key, result.data, rev)
      if (written === 'conflict') return respond(409, { error: 'revision-conflict' })
      return respond(200, written)
    }

    return respond(404, { error: 'not-found' })
  }
}

export { SESSION_COOKIE }
