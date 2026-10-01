import type { IncomingMessage, ServerResponse } from 'node:http'
import { getRuntime } from './runtime'
import type { ApiRequest, ApiResponse } from './api'

/**
 * Node req/res in, Node req/res out.
 *
 * Vercel's Node runtime hands the same objects as `node:http`, so one bridge
 * serves both the deployed functions and the local dev server. Bodies are
 * capped: the console sends documents, not uploads, and a 2 MB limit turns a
 * hostile payload into a 413 instead of a memory problem.
 */

const MAX_BODY_BYTES = 2 * 1024 * 1024

function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        reject(new Error('too-large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (!chunks.length) return resolve(undefined)
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(new Error('bad-json'))
      }
    })
    req.on('error', reject)
  })
}

const flatHeaders = (req: IncomingMessage): Record<string, string> => {
  const headers: Record<string, string> = {}
  for (const [name, value] of Object.entries(req.headers)) {
    headers[name.toLowerCase()] = Array.isArray(value) ? value.join(', ') : String(value ?? '')
  }
  return headers
}

export async function serve(req: IncomingMessage, res: ServerResponse) {
  const runtime = getRuntime()
  if (!runtime) {
    res.statusCode = 503
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ error: 'content-api-not-configured', hint: 'Set DATABASE_URL (or POSTGRES_URL) on the deployment.' }))
    return
  }

  let body: unknown
  try {
    body = await readBody(req)
  } catch (error) {
    const tooLarge = (error as Error).message === 'too-large'
    res.statusCode = tooLarge ? 413 : 400
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ error: tooLarge ? 'payload-too-large' : 'invalid-json' }))
    return
  }

  const path = (req.url ?? '/').split('?')[0]
  const response: ApiResponse = await runtime.handle({
    method: req.method ?? 'GET',
    path,
    headers: flatHeaders(req),
    body,
  } satisfies ApiRequest)

  res.statusCode = response.status
  for (const [name, value] of Object.entries(response.headers)) res.setHeader(name, value)
  res.end(response.body === null || response.body === undefined ? '' : JSON.stringify(response.body))
}
