import { createServer } from 'node:http'
import { serve } from '../bridge'

/** Local stand-in for the Vercel functions: same handlers, same bridge. */
const port = Number(process.env.API_PORT ?? 8787)

createServer((req, res) => {
  void serve(req, res)
}).listen(port, () => {
  console.log(`content api on http://localhost:${port} (database: ${process.env.DATABASE_URL || process.env.POSTGRES_URL ? 'configured' : 'MISSING — requests answer 503'})`)
})
