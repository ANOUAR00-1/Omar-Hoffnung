import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { Query } from './store'

/**
 * Operator authentication.
 *
 * Passwords use scrypt with a per-record salt and are compared in constant
 * time. Session cookies carry 32 random bytes and the database keeps only
 * their SHA-256, so a leaked table cannot be replayed as a live session.
 */

const SCRYPT_PARAMS = { N: 1 << 14, r: 8, p: 1 }
export const SESSION_COOKIE = 'oh_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 12

const scryptAsync = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, SCRYPT_PARAMS, (error, derived) => (error ? reject(error) : resolve(derived)))
  })

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const derived = await scryptAsync(password, salt)
  return `v1$${salt}$${derived.toString('hex')}`
}

// scrypt output is 64 bytes: 128 lower-case hex characters. A stored hash that
// does not match that exact shape (truncated, non-hex, extra fields) is refused
// before Buffer.from/timingSafeEqual can throw or compare mismatched lengths.
const HASH_HEX = /^[0-9a-f]{128}$/

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (typeof stored !== 'string') return false
  const parts = stored.split('$')
  if (parts.length !== 3) return false
  const [version, salt, hex] = parts
  if (version !== 'v1' || !salt || !HASH_HEX.test(hex)) return false
  const derived = await scryptAsync(password, salt)
  const expected = Buffer.from(hex, 'hex')
  return expected.length === derived.length && timingSafeEqual(derived, expected)
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export { hashToken }

export type Session = { email: string; expiresAt: number }

export interface AccountStore {
  /** Creates the operator on first login; later calls only check the password. */
  ensureOperator(email: string, password: string): Promise<'created' | 'exists' | 'wrong-password'>
  /**
   * Creates the operator or **replaces** its password. A replacement also drops
   * that operator's sessions: rotating a password is what a developer does after
   * a leak, and leaving the old sessions alive would defeat the point.
   */
  setOperatorPassword(email: string, password: string): Promise<'created' | 'rotated'>
  authenticate(email: string, password: string): Promise<boolean>
  createSession(email: string): Promise<{ token: string; expiresAt: number }>
  readSession(token: string): Promise<Session | null>
  deleteSession(token: string): Promise<void>
  close(): Promise<void>
}

export class MemoryAccounts implements AccountStore {
  private operators = new Map<string, string>()
  private sessions = new Map<string, Session>()

  async ensureOperator(email: string, password: string) {
    const key = email.toLowerCase()
    if (this.operators.has(key)) return (await this.authenticate(key, password)) ? 'exists' : 'wrong-password'
    this.operators.set(key, await hashPassword(password))
    return 'created'
  }

  async setOperatorPassword(email: string, password: string) {
    const key = email.toLowerCase()
    const existed = this.operators.has(key)
    this.operators.set(key, await hashPassword(password))
    for (const [token, session] of this.sessions) {
      if (session.email === key) this.sessions.delete(token)
    }
    return existed ? 'rotated' : 'created'
  }

  async authenticate(email: string, password: string) {
    const stored = this.operators.get(email.toLowerCase())
    return stored ? verifyPassword(password, stored) : false
  }

  async createSession(email: string) {
    const token = randomBytes(32).toString('base64url')
    const session = { email: email.toLowerCase(), expiresAt: Date.now() + SESSION_TTL_MS }
    this.sessions.set(hashToken(token), session)
    return { token, expiresAt: session.expiresAt }
  }

  async readSession(token: string) {
    const session = this.sessions.get(hashToken(token))
    if (!session) return null
    if (session.expiresAt < Date.now()) {
      this.sessions.delete(hashToken(token))
      return null
    }
    return session
  }

  async deleteSession(token: string) {
    this.sessions.delete(hashToken(token))
  }

  async close() {
    this.operators.clear()
    this.sessions.clear()
  }
}

export class PostgresAccounts implements AccountStore {
  constructor(private query: Query) {}

  async ensureOperator(email: string, password: string) {
    const key = email.toLowerCase()
    const existing = await this.query('SELECT id FROM operator WHERE email = $1', [key])
    if (existing.rows.length) return (await this.authenticate(key, password)) ? 'exists' : 'wrong-password'
    await this.query('INSERT INTO operator (email, password_hash) VALUES ($1, $2)', [key, await hashPassword(password)])
    return 'created'
  }

  async setOperatorPassword(email: string, password: string) {
    const key = email.toLowerCase()
    const hash = await hashPassword(password)
    const existing = await this.query('SELECT id FROM operator WHERE email = $1', [key])
    if (!existing.rows.length) {
      await this.query('INSERT INTO operator (email, password_hash) VALUES ($1, $2)', [key, hash])
      return 'created'
    }
    await this.query('UPDATE operator SET password_hash = $2 WHERE email = $1', [key, hash])
    // A rotated password invalidates the sessions it was leaked with.
    await this.query('DELETE FROM session WHERE operator_id = (SELECT id FROM operator WHERE email = $1)', [key])
    return 'rotated'
  }

  async authenticate(email: string, password: string) {
    const result = await this.query('SELECT password_hash FROM operator WHERE email = $1', [email.toLowerCase()])
    const stored = result.rows[0]?.password_hash as string | undefined
    return stored ? verifyPassword(password, stored) : false
  }

  async createSession(email: string) {
    const token = randomBytes(32).toString('base64url')
    const expiresAt = Date.now() + SESSION_TTL_MS
    await this.query(
      'INSERT INTO session (token_hash, operator_id, expires_at) SELECT $1, id, to_timestamp($2 / 1000.0) FROM operator WHERE email = $3',
      [hashToken(token), expiresAt, email.toLowerCase()],
    )
    return { token, expiresAt }
  }

  async readSession(token: string) {
    const result = await this.query(
      'SELECT operator.email AS email, session.expires_at AS expires FROM session JOIN operator ON operator.id = session.operator_id WHERE session.token_hash = $1',
      [hashToken(token)],
    )
    const row = result.rows[0]
    if (!row) return null
    const expiresAt = new Date(row.expires as string | number | Date).getTime()
    if (expiresAt < Date.now()) {
      await this.deleteSession(token)
      return null
    }
    return { email: row.email as string, expiresAt }
  }

  async deleteSession(token: string) {
    await this.query('DELETE FROM session WHERE token_hash = $1', [hashToken(token)])
  }

  async close() {}
}

export function sessionCookie(token: string, { secure, maxAge }: { secure: boolean; maxAge: number }) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}; Max-Age=${maxAge}`
}

export const clearSessionCookie = (secure: boolean) =>
  `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}; Max-Age=0`

export function readSessionCookie(header: string | undefined): string | null {
  if (!header) return null
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=')
    if (name === SESSION_COOKIE) return rest.join('=') || null
  }
  return null
}
