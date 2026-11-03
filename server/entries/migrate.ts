import { createPostgresStores, initSchema } from '../postgres'

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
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
