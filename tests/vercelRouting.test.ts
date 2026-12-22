import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { serve } from '../backend/server/bridge'
import content from '../api/content'
import login from '../api/auth/login'
import logout from '../api/auth/logout'
import session from '../api/auth/session'
import documentsIndex from '../api/admin/documents/index'
import documentsKey from '../api/admin/documents/[key]'

/**
 * Vercel maps files under the root `api/` directory to URLs. The repo layout
 * is the routing contract, so these checks fail if a route file is renamed,
 * loses its re-export, or the SPA fallback starts swallowing `/api/`.
 */

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const readJson = (relative: string) => JSON.parse(readFileSync(path.join(repoRoot, relative), 'utf8'))

describe('vercel /api routing layout', () => {
  it('gives every entry file the same shared handler', () => {
    for (const [route, handler] of [
      ['content', content],
      ['auth/login', login],
      ['auth/logout', logout],
      ['auth/session', session],
      ['admin/documents', documentsIndex],
      ['admin/documents/[key]', documentsKey],
    ] as const) {
      expect(handler, route).toBe(serve)
    }
  })

  it('maps every URL the browser calls to an existing function file', () => {
    const routes: [string, string][] = [
      ['/api/content', 'api/content.ts'],
      ['/api/auth/login', 'api/auth/login.ts'],
      ['/api/auth/logout', 'api/auth/logout.ts'],
      ['/api/auth/session', 'api/auth/session.ts'],
      ['/api/admin/documents', 'api/admin/documents/index.ts'],
      // `records.courses` is one path segment (no slash), so `[key]` matches it.
      ['/api/admin/documents/records.courses', 'api/admin/documents/[key].ts'],
      ['/api/admin/documents/settings', 'api/admin/documents/[key].ts'],
    ]
    for (const [, file] of routes) {
      expect(existsSync(path.join(repoRoot, file)), file).toBe(true)
    }
  })

  it('keeps /api/ out of the SPA fallback and points everything else at index.html', () => {
    const config = readJson('vercel.json')
    const fallback = config.rewrites.find((rule: { destination: string }) => rule.destination === '/index.html')
    expect(fallback, 'no SPA fallback in vercel.json').toBeTruthy()

    // Vercel's `source` is a path pattern; this one is a raw regex group.
    const matcher = new RegExp(`^${fallback.source}$`)
    expect(matcher.test('/api/content')).toBe(false)
    expect(matcher.test('/api/auth/login')).toBe(false)
    expect(matcher.test('/api/admin/documents/records.courses')).toBe(false)
    expect(matcher.test('/')).toBe(true)
    expect(matcher.test('/courses')).toBe(true)
    expect(matcher.test('/admin/content')).toBe(true)
    expect(matcher.test('/blog/un-article')).toBe(true)
  })

  it('matches the build settings to the monorepo scripts and Node pin', () => {
    const config = readJson('vercel.json')
    const rootPackage = readJson('package.json')
    const workspacePackage = (name: string) => readJson(`${name}/package.json`)

    expect(config.framework).toBe('vite')
    expect(config.installCommand).toBe('npm ci')
    expect(config.buildCommand).toBe('npm run build')
    expect(config.outputDirectory).toBe('frontend/dist')
    // `npm run build` at the root delegates to the frontend workspace, whose
    // Vite default outDir is `dist` inside `frontend/`.
    expect(rootPackage.workspaces).toEqual(['frontend', 'backend'])
    expect(rootPackage.scripts.build).toBe('npm run build --workspace=frontend')
    expect(workspacePackage('frontend').scripts.build).toContain('vite build')
    expect(rootPackage.engines.node).toBe('24.x')
    expect(existsSync(path.join(repoRoot, 'package-lock.json'))).toBe(true)
  })

  it('keeps the function route regex in sync with dynamic document keys', () => {
    // Mirrors /^\/api\/admin\/documents\/([a-z.]+)$/ in backend/server/api.ts.
    const route = /^\/api\/admin\/documents\/([a-z.]+)$/
    for (const key of ['landing', 'pages', 'records.courses', 'records.stories', 'records.team', 'records.testimonials', 'blog', 'media', 'settings']) {
      expect(route.exec(`/api/admin/documents/${key}`)?.[1], key).toBe(key)
    }
    expect(route.exec('/api/admin/documents/records.courses/extra')).toBeNull()
  })
})
