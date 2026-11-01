import { build } from 'esbuild'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { basename, dirname, resolve } from 'node:path'
import { writeFile, mkdir, readFile } from 'node:fs/promises'

/**
 * Runs a TypeScript server entry with no build step of its own.
 *
 * esbuild is already here through Vite, so bundling to a temp module keeps the
 * server code in TypeScript without adding a second toolchain — and the same
 * modules the Vercel functions import are the ones that end up running.
 */
/**
 * Reads the env files before the entry runs, so `DATABASE_URL` set once reaches
 * the API, the migrations and the seed scripts alike.
 *
 * Precedence, lowest to highest: `.env`, `.env.local`, `backend/.env`,
 * `backend/.env.local`. A shell-exported variable still wins over every file,
 * and a file that is not there is simply not a problem. `.env.local` matters:
 * it is where `neon env pull` writes the cloud DATABASE_URL, and a loader that
 * skipped it would silently keep talking to the local database.
 */
const here = dirname(fileURLToPath(import.meta.url))
const backendRoot = resolve(here, '..')
const repoRoot = resolve(backendRoot, '..')

function parseEnv(text) {
  const values = {}
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const equals = trimmed.indexOf('=')
    if (equals < 1) continue
    const key = trimmed.slice(0, equals).trim()
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue
    let value = trimmed.slice(equals + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    values[key] = value
  }
  return values
}

async function loadEnvFile(file) {
  try {
    return parseEnv(await readFile(file, 'utf8'))
  } catch {
    return {}
  }
}

const envFromFiles = {
  ...(await loadEnvFile(resolve(repoRoot, '.env'))),
  ...(await loadEnvFile(resolve(repoRoot, '.env.local'))),
  ...(await loadEnvFile(resolve(backendRoot, '.env'))),
  ...(await loadEnvFile(resolve(backendRoot, '.env.local'))),
}
for (const [key, value] of Object.entries(envFromFiles)) {
  if (process.env[key] === undefined) process.env[key] = value
}

const entry = process.argv[2]
if (!entry) {
  console.error('usage: node scripts/runServer.mjs server/entries/<name>.ts [args…]')
  process.exit(1)
}

const outdir = 'node_modules/.tmp/server-entries'
const outfile = `${outdir}/${basename(entry, '.ts')}.mjs`

await mkdir(outdir, { recursive: true })
await build({
  entryPoints: [resolve(entry)],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  outfile,
  external: ['pg', 'zod'],
  logLevel: 'warning',
})

process.argv = [process.argv[0], outfile, ...process.argv.slice(3)]
await import(pathToFileURL(resolve(outfile)).href)
