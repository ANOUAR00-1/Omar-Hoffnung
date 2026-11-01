import { createPostgresStores, initSchema } from '../postgres'

// Migrations need a direct connection: a pooled endpoint (PgBouncer in
// transaction mode) cannot run DDL reliably. Neon publishes both, so the
// unpooled URL wins when it is there.
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || process.env.POSTGRES_URL
if (!url) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}

const stores = createPostgresStores(url)
try {
  await initSchema(stores.db)
  console.log('schema applied (idempotent)')
} finally {
  await stores.close()
}
