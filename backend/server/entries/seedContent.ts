import { blogPosts } from '../../../frontend/src/data/phase4'
import { seedDemoRecords } from '../../../frontend/src/data/demoRecords'
import { seedCourseRecords, seedMediaEntries } from '../../../frontend/src/data/seedRecords'
import { createPostgresStores, initSchema } from '../postgres'
import type { DocumentKey } from '../documents'

/**
 * Fills an empty database with the content the repository already ships.
 *
 * Idempotent by design: a namespace that already has a document is skipped, so
 * running this after an operator has edited the site never overwrites their
 * work. Use --force to overwrite.
 *
 * The example learner records stay drafts on the way in. They exist to show
 * what a card looks like, and publishing unapproved names or quotes would
 * break the honesty rule the public site is built on.
 */

// Seeding is DDL plus writes: use the direct connection when one is published.
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || process.env.POSTGRES_URL
if (!url) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}
const force = process.argv.includes('--force')

const drafts = <T extends { status: 'draft' | 'published' }>(items: T[]) =>
  items.map((item) => ({ ...item, status: 'draft' as const }))

const demo = seedDemoRecords()
const documents: Partial<Record<DocumentKey, unknown>> = {
  landing: { fr: {}, en: {}, ar: {} },
  'records.courses': seedCourseRecords(),
  'records.stories': drafts(demo.stories),
  'records.team': drafts(demo.team),
  'records.testimonials': drafts(demo.testimonials),
  blog: blogPosts.map((post) => ({ ...post, status: 'published' as const })),
  media: seedMediaEntries(),
}

const stores = createPostgresStores(url)
try {
  await initSchema(stores.db)
  for (const [key, body] of Object.entries(documents)) {
    const existing = await stores.store.read(key as DocumentKey)
    if (existing && !force) {
      console.log(`skip   ${key} (rev ${existing.rev} already stored)`)
      continue
    }
    const written = await stores.store.write(key as DocumentKey, body, null)
    console.log(`${existing ? 'forced' : 'seeded'} ${key} (rev ${typeof written === 'object' ? written.rev : '?'})`)
  }
  console.log('\nsettings are left unset: the console writes them the first time the school saves its settings.')
} finally {
  await stores.close()
}
