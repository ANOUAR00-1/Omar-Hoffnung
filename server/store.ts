import type { DocumentKey } from './documents'

/**
 * Storage behind one small interface so the handlers can be tested against a
 * real Postgres or an in-memory map without knowing which they got.
 */
export type StoredDocument = { body: unknown; rev: number }

export type Query = (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }>
export type Db = { query: Query }

export interface ContentStore {
  read(key: DocumentKey): Promise<StoredDocument | null>
  /**
   * Writes a document. With `expectedRev` the write is refused when somebody
   * else saved first (the console shows a conflict instead of silently losing
   * an operator's work); with null it is an unconditional upsert, used by the
   * seed script.
   */
  write(key: DocumentKey, body: unknown, expectedRev: number | null): Promise<{ rev: number } | 'conflict'>
  readAll(keys: DocumentKey[]): Promise<Partial<Record<DocumentKey, StoredDocument>>>
  close(): Promise<void>
}

export class PostgresStore implements ContentStore {
  constructor(private db: Db) {}

  async read(key: DocumentKey) {
    const result = await this.db.query('SELECT body, rev FROM content_document WHERE key = $1', [key])
    const row = result.rows[0]
    return row ? { body: row.body, rev: Number(row.rev) } : null
  }

  async readAll(keys: DocumentKey[]) {
    const result = await this.db.query('SELECT key, body, rev FROM content_document WHERE key = ANY($1)', [keys])
    const docs: Partial<Record<DocumentKey, StoredDocument>> = {}
    for (const row of result.rows) {
      docs[row.key as DocumentKey] = { body: row.body, rev: Number(row.rev) }
    }
    return docs
  }

  async write(key: DocumentKey, body: unknown, expectedRev: number | null) {
    const json = JSON.stringify(body)
    if (expectedRev === null) {
      const result = await this.db.query(
        `INSERT INTO content_document (key, body, rev, updated_at)
         VALUES ($1, $2::jsonb, 1, now())
         ON CONFLICT (key) DO UPDATE SET body = EXCLUDED.body, rev = content_document.rev + 1, updated_at = now()
         RETURNING rev`,
        [key, json],
      )
      return { rev: Number(result.rows[0].rev) }
    }
    const result = await this.db.query(
      `UPDATE content_document SET body = $2::jsonb, rev = rev + 1, updated_at = now()
       WHERE key = $1 AND rev = $3
       RETURNING rev`,
      [key, json, expectedRev],
    )
    if (result.rowCount) return { rev: Number(result.rows[0].rev) }
    const current = await this.read(key)
    // A missing document means the first write of that namespace: take it.
    if (!current) {
      const inserted = await this.db.query(
        'INSERT INTO content_document (key, body, rev, updated_at) VALUES ($1, $2::jsonb, 1, now()) ON CONFLICT (key) DO NOTHING RETURNING rev',
        [key, json],
      )
      if (inserted.rowCount) return { rev: 1 }
      return 'conflict'
    }
    return 'conflict'
  }

  async close() {}
}

export class MemoryStore implements ContentStore {
  private docs = new Map<DocumentKey, StoredDocument>()

  async read(key: DocumentKey) {
    const doc = this.docs.get(key)
    return doc ? { body: doc.body, rev: doc.rev } : null
  }

  async readAll(keys: DocumentKey[]) {
    const out: Partial<Record<DocumentKey, StoredDocument>> = {}
    for (const key of keys) {
      const doc = this.docs.get(key)
      if (doc) out[key] = { ...doc }
    }
    return out
  }

  async write(key: DocumentKey, body: unknown, expectedRev: number | null) {
    const current = this.docs.get(key)
    if (expectedRev !== null && (current?.rev ?? 1) !== expectedRev) return 'conflict'
    const rev = (current?.rev ?? 0) + 1
    this.docs.set(key, { body, rev })
    return { rev }
  }

  async close() {
    this.docs.clear()
  }
}
