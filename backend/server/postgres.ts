import { Pool } from 'pg'
import { PostgresAccounts } from './auth'
import { schemaSql } from './schema'
import { PostgresStore } from './store'
import type { Db } from './store'

/** One pool, one schema, both stores. */
export async function initSchema(db: Db) {
  await db.query(schemaSql)
}

export function createPostgresStores(connectionString: string) {
  const pool = new Pool({ connectionString, max: 5 })
  const db: Db = {
    query: async (sql, params) => {
      const result = await pool.query(sql, params as unknown[])
      return { rows: result.rows as Record<string, unknown>[], rowCount: result.rowCount }
    },
  }
  return {
    db,
    store: new PostgresStore(db),
    accounts: new PostgresAccounts(db.query),
    close: () => pool.end(),
  }
}
