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

const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8' }

const respond = (status: number, body: unknown, headers: Record<string, string> = {}): ApiResponse => ({
  status,
  headers: { ...JSON_HEADERS, ...headers },
  body,
})

/** A fixed hash so a wrong email costs the same time as a wrong password. */
const DUMMY_HASH = 'v1$0000$' + '0'.repeat(128)

const MAX_ATTEMPTS = 8
const WINDOW_MS = 1000 * 60 * 15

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
   */
  const blocked = (key: string) => {
    const entry = failures.get(key)
    return !!entry && entry.count >= MAX_ATTEMPTS && Date.now() - entry.first < WINDOW_MS
  }

  const recordFailure = (key: string) => {
    const now = Date.now()
    const entry = failures.get(key)
    if (!entry || now - entry.first > WINDOW_MS) failures.set(key, { count: 1, first: now })
    else entry.count += 1
  }

  const operator = async (headers: Record<string, string>): Promise<Session | null> => {
    const token = readSessionCookie(headers.cookie ?? headers.Cookie)
    return token ? accounts.readSession(token) : null
  }

  /**
   * Writes need a JSON content type. SameSite=Lax already stops a cross-site
   * form from sending the session cookie; this stops the ones that could.
   */
  const isJsonWrite = (headers: Record<string, string>) =>
    (headers['content-type'] ?? headers['Content-Type'] ?? '').includes('application/json')

  return async function handle(request: ApiRequest): Promise<ApiResponse> {
    const { method, path, headers, body } = request
    const cookieFlags = { secure: secureCookies, maxAge: 60 * 60 * 12 }

    if (path === '/api/content' && method === 'GET') {
      const docs = await store.readAll(documentKeys)
      const plain: Partial<Record<DocumentKey, unknown>> = {}
      for (const key of documentKeys) {
        if (docs[key]) plain[key] = docs[key]!.body
      }
      return respond(200, projectPublic(plain))
    }

    if (path === '/api/auth/login' && method === 'POST') {
      const email = typeof body === 'object' && body !== null ? String((body as any).email ?? '') : ''
      const password = typeof body === 'object' && body !== null ? String((body as any).password ?? '') : ''
      if (!email || !password) return respond(400, { error: 'email and password are required' })
      const key = `login:${email.toLowerCase()}`
      if (blocked(key)) return respond(429, { error: 'Trop de tentatives. Réessayez dans quelques minutes.' })

      const stored = await accounts.authenticate(email, password)
      if (!stored) {
        recordFailure(key)
        await verifyPassword(password, DUMMY_HASH).catch(() => false)
        return respond(401, { error: 'Identifiants incorrects.' })
      }
      failures.delete(key)
      const session = await accounts.createSession(email)
      return respond(200, { email: email.toLowerCase() }, { 'set-cookie': sessionCookie(session.token, cookieFlags) })
    }

    if (path === '/api/auth/logout' && method === 'POST') {
      const token = readSessionCookie(headers.cookie ?? headers.Cookie)
      if (token) await accounts.deleteSession(token)
      return respond(204, null, { 'set-cookie': clearSessionCookie() })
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
