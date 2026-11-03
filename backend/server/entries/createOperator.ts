import { createPostgresStores, initSchema } from '../postgres'

/**
 * Creates the first operator. Credentials come from the environment only —
 * there is no default password in this repository, and none will be invented.
 *
 * `--rotate` replaces the password of an operator that already exists and
 * drops that operator's sessions. Without it, an existing operator is left
 * alone: a typo in OPERATOR_PASSWORD must never be able to lock the school
 * out of its own console.
 */
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || process.env.POSTGRES_URL
const email = process.env.OPERATOR_EMAIL
const password = process.env.OPERATOR_PASSWORD
const rotate = process.argv.includes('--rotate')

if (!url || !email || !password) {
  console.error('DATABASE_URL, OPERATOR_EMAIL and OPERATOR_PASSWORD are required')
  process.exit(1)
}
if (password.length < 14) {
  console.error('OPERATOR_PASSWORD must be at least 14 characters')
  process.exit(1)
}

const stores = createPostgresStores(url)
try {
  await initSchema(stores.db)
  if (rotate) {
    const result = await stores.accounts.setOperatorPassword(email, password)
    console.log(result === 'created'
      ? `operator created for ${email}`
      : `operator password rotated for ${email}; its sessions were dropped`)
    process.exit(0)
  }
  const result = await stores.accounts.ensureOperator(email, password)
  console.log(result === 'created' ? `operator created for ${email}` : result === 'exists' ? `operator already exists: ${email}` : 'an operator already exists and this password does not match it')
} finally {
  await stores.close()
}
