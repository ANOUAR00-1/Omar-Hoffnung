import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
import { basename, resolve } from 'node:path'
import { writeFile, mkdir } from 'node:fs/promises'

/**
 * Runs a TypeScript server entry with no build step of its own.
 *
 * esbuild is already here through Vite, so bundling to a temp module keeps the
 * server code in TypeScript without adding a second toolchain — and the same
 * modules the Vercel functions import are the ones that end up running.
 */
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
