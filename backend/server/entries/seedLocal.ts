import { randomBytes } from 'node:crypto'
import { blogPosts } from '../../../frontend/src/data/phase4'
import { seedDemoRecords } from '../../../frontend/src/data/demoRecords'
import { seedCourseRecords, seedMediaEntries } from '../../../frontend/src/data/seedRecords'
import { LocalDatabase, localStatePath } from '../localStore'
import type { DocumentKey } from '../documents'

/**
 * Seeds the **local** store: the demo content and an operator account, so the
 * console can be worked on without a database.
 *
 * The cloud path is `npm run db:seed` + `npm run db:operator` against Neon.
 * This is the same thing for `backend/.local/state.json`, and it seeds the
 * admin account too — an operator whose password is the one you choose, not a
 * different one you have to remember for each environment.
 *
 * The password comes from the environment (`OPERATOR_PASSWORD`, ≥14
 * characters). When it is missing, one is generated and printed once: a
 * password has no place in a repository, but a local developer should not have
 * to invent one by hand either.
 */

const force = process.argv.includes('--force')
const operatorOnly = process.argv.includes('--operator-only')
const rotate = process.argv.includes('--rotate')

const email = (process.env.OPERATOR_EMAIL ?? 'admin@omars-hoffnung.demo').trim().toLowerCase()
const generated = process.env.OPERATOR_PASSWORD ? '' : `oh-${randomPassword()}`
const password = process.env.OPERATOR_PASSWORD || generated

function randomPassword(): string {
  // 24 characters from an unambiguous alphabet: no padding, no symbols a shell
  // would eat, and long enough for the operator's own rule.
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
  const bytes = randomBytes(24)
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')
}

if (password.length < 14) {
  console.error('OPERATOR_PASSWORD must be at least 14 characters')
  process.exit(1)
}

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

const file = localStatePath()
const database = await LocalDatabase.open(file)

if (!operatorOnly) {
  for (const [key, body] of Object.entries(documents)) {
    const existing = await database.store.read(key as DocumentKey)
    if (existing && !force) {
      console.log(`skip   ${key} (rev ${existing.rev} already stored)`)
      continue
    }
    const written = await database.store.write(key as DocumentKey, body, null)
    console.log(`${existing ? 'forced' : 'seeded'} ${key} (rev ${typeof written === 'object' ? written.rev : '?'})`)
  }
}

const operator = rotate
  ? await database.accounts.setOperatorPassword(email, password)
  : await database.accounts.ensureOperator(email, password)
if (operator === 'created') console.log(`operator created for ${email}`)
else if (operator === 'exists') console.log(`operator already exists: ${email}`)
else if (operator === 'rotated') console.log(`operator password rotated for ${email}; its sessions were dropped`)
else {
  console.error(`an operator already exists and this password does not match it: ${email}`)
  console.error('pick another OPERATOR_PASSWORD, pass --rotate to replace it, or delete the local state file to start over')
  process.exit(1)
}

console.log(`\nlocal store: ${file}`)
console.log('sign in at:   http://localhost:5173/admin/login')
console.log(`e-mail:       ${email}`)
console.log(generated
  ? `password:     ${password}  (generated — set OPERATOR_PASSWORD to choose your own)`
  : 'password:     the one in OPERATOR_PASSWORD (not repeated here)')
console.log('\nstart the API with `npm run api:dev`; it uses this file when DATABASE_URL is not set.')
console.log('settings are left unset: the console writes them the first time the school saves its settings.')
