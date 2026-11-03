import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { basename, dirname, resolve } from 'node:path'
import { existsSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import type { DocumentKey } from './documents'
import type { ContentStore, StoredDocument } from './store'
import { hashPassword, hashToken, verifyPassword, type AccountStore, type Session } from './auth'

/**
 * A file-backed store for working on the console without a database.
 *
 * The cloud path is Postgres; this is the same contract written to one JSON
 * file under `backend/.local/`, which is git-ignored like every other local
 * state file. It exists for one reason: a developer who wants the admin
 * console — sessions, publishing, the operator account — on a machine with no
 * Neon project should not have to answer 503 for every request.
 *
 * The rules are the same as the database ones: scrypt-hashed passwords, session
 * cookies that only ever store a hash, and a revision per document so a
 * conflicting write is still refused instead of silently overwritten.
 *
 * Every operation re-reads the file first. The seeder and the API are two
 * processes, and a file that both can see has to be the source of truth for
 * both — otherwise seeding while the server runs would leave the server
 * serving a stale copy.
 */

/**
 * The backend folder.
 *
 * Not `import.meta.url`: the scripts are bundled into `node_modules/.tmp`
 * before they run, so the module's own path points at the bundle, not at the
 * source. The working directory is the reliable answer — npm runs a
 * workspace script from that workspace's folder, and the repository root is
 * the other place a developer starts from.
 */
function backendFolder(): string {
  const cwd = process.cwd()
  if (basename(cwd) === 'backend') return cwd
  if (existsSync(resolve(cwd, 'backend', 'package.json'))) return resolve(cwd, 'backend')
  return cwd
}

/** `backend/.local/state.json`, unless `LOCAL_STATE_FILE` says otherwise. */
export function localStatePath(): string {
  return process.env.LOCAL_STATE_FILE
    ? resolve(process.env.LOCAL_STATE_FILE)
    : resolve(backendFolder(), '.local', 'state.json')
}

export type LocalState = {
  documents: Record<string, StoredDocument>
  /** e-mail (lower case) → scrypt hash */
  operators: Record<string, string>
  /** token hash → session */
  sessions: Record<string, Session>
}

export const emptyLocalState = (): LocalState => ({ documents: {}, operators: {}, sessions: {} })

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Parses a stored file; anything unreadable is treated as an empty store. */
export function parseLocalState(raw: string): LocalState {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return emptyLocalState()
  }
  if (!isRecord(parsed)) return emptyLocalState()
  const documents: Record<string, StoredDocument> = {}
  if (isRecord(parsed.documents)) {
    for (const [key, value] of Object.entries(parsed.documents)) {
      if (!isRecord(value)) continue
      const rev = Number(value.rev)
      if (!Number.isFinite(rev)) continue
      documents[key] = { body: value.body, rev }
    }
  }
  const operators: Record<string, string> = {}
  if (isRecord(parsed.operators)) {
    for (const [email, hash] of Object.entries(parsed.operators)) {
      if (typeof hash === 'string' && hash) operators[email.toLowerCase()] = hash
    }
  }
  const sessions: Record<string, Session> = {}
  if (isRecord(parsed.sessions)) {
    for (const [token, value] of Object.entries(parsed.sessions)) {
      if (!isRecord(value)) continue
      const expiresAt = Number(value.expiresAt)
      if (typeof value.email !== 'string' || !Number.isFinite(expiresAt)) continue
      sessions[token] = { email: value.email, expiresAt }
    }
  }
  return { documents, operators, sessions }
}

export class LocalDatabase {
  readonly file: string
  private queue: Promise<unknown> = Promise.resolve()

  private constructor(file: string) {
    this.file = file
  }

  static async open(file = localStatePath()): Promise<LocalDatabase> {
    return new LocalDatabase(file)
  }

  /** True once the file exists — i.e. once the local seeder has run. */
  async hasState(): Promise<boolean> {
    try {
      await readFile(this.file, 'utf8')
      return true
    } catch {
      return false
    }
  }

  async read(): Promise<LocalState> {
    try {
      return parseLocalState(await readFile(this.file, 'utf8'))
    } catch {
      return emptyLocalState()
    }
  }

  private async write(state: LocalState): Promise<void> {
    await mkdir(dirname(this.file), { recursive: true })
    const tmp = `${this.file}.tmp`
    await writeFile(tmp, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
    await rename(tmp, this.file)
  }

  /** Serialised read-modify-write, so two requests cannot lose each other. */
  private transaction<T>(mutate: (state: LocalState) => T | Promise<T>): Promise<T> {
    const run = this.queue.then(async () => {
      const state = await this.read()
      const result = await mutate(state)
      await this.write(state)
      return result
    })
    this.queue = run.catch((error) => {
      console.error('local store write failed', error)
    })
    return run
  }

  readonly store: ContentStore = {
    read: async (key: DocumentKey) => {
      const state = await this.read()
      const doc = state.documents[key]
      return doc ? { body: doc.body, rev: doc.rev } : null
    },
    readAll: async (keys: DocumentKey[]) => {
      const state = await this.read()
      const out: Partial<Record<DocumentKey, StoredDocument>> = {}
      for (const key of keys) {
        const doc = state.documents[key]
        if (doc) out[key] = { ...doc }
      }
      return out
    },
    write: async (key: DocumentKey, body: unknown, expectedRev: number | null) =>
      this.transaction((state) => {
        const current = state.documents[key]
        if (expectedRev !== null && (current?.rev ?? 1) !== expectedRev) return 'conflict'
        const rev = (current?.rev ?? 0) + 1
        state.documents[key] = { body, rev }
        return { rev }
      }),
    close: async () => {},
  }

  readonly accounts: AccountStore = {
    ensureOperator: async (email: string, password: string) => this.transaction(async (state) => {
      const key = email.toLowerCase()
      const stored = state.operators[key]
      if (stored) return (await verifyPassword(password, stored)) ? 'exists' : 'wrong-password'
      state.operators[key] = await hashPassword(password)
      return 'created'
    }),
    setOperatorPassword: async (email: string, password: string) => this.transaction(async (state) => {
      const key = email.toLowerCase()
      const existed = key in state.operators
      state.operators[key] = await hashPassword(password)
      // A rotated password invalidates the sessions it was leaked with.
      for (const [token, session] of Object.entries(state.sessions)) {
        if (session.email === key) delete state.sessions[token]
      }
      return existed ? 'rotated' : 'created'
    }),
    authenticate: async (email: string, password: string) => {
      const state = await this.read()
      const stored = state.operators[email.toLowerCase()]
      return stored ? verifyPassword(password, stored) : false
    },
    createSession: async (email: string) => this.transaction((state) => {
      const token = randomBytes(32).toString('base64url')
      const session = { email: email.toLowerCase(), expiresAt: Date.now() + 1000 * 60 * 60 * 12 }
      state.sessions[hashToken(token)] = session
      return { token, expiresAt: session.expiresAt }
    }),
    readSession: async (token: string) => {
      const state = await this.read()
      const session = state.sessions[hashToken(token)]
      if (!session) return null
      if (session.expiresAt < Date.now()) return null
      return session
    },
    deleteSession: async (token: string) => this.transaction((state) => {
      delete state.sessions[hashToken(token)]
    }),
    close: async () => {},
  }
}
