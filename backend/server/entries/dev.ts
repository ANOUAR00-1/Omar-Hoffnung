import { createServer } from 'node:http'
import { serve } from '../bridge'
import { existsSync } from 'node:fs'
import { localStatePath } from '../localStore'
import { localModeEnabled } from '../runtime'

/** Local stand-in for the Vercel functions: same handlers, same bridge. */
const port = Number(process.env.API_PORT ?? 8787)

const database = process.env.DATABASE_URL || process.env.POSTGRES_URL
const localFile = localStatePath()
const localReady = localModeEnabled() || (!database && existsSync(localFile))

createServer((req, res) => {
  void serve(req, res)
}).listen(port, () => {
  if (localReady) {
    console.log(`content api on http://localhost:${port} (database: local file store — ${localFile})`)
    if (database) console.log('  LOCAL_CONTENT_STORE is on, so the configured DATABASE_URL is ignored')
    if (!existsSync(localFile)) console.log('  run `npm run db:seed:local` to create it')
    return
  }
  if (database) {
    console.log(`content api on http://localhost:${port} (database: configured)`)
    return
  }
  console.log(`content api on http://localhost:${port} (database: MISSING — requests answer 503)`)
  console.log('  seed the local store with `npm run db:seed:local`, or set DATABASE_URL for Neon')
})
