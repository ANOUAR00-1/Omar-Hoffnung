import { describe, expect, it } from 'vitest'
// The SEO script is plain ESM outside the TypeScript projects (see tsconfig
// `include` lists), so it is imported here only to guard its static path list
// against drift from the app's real routes and seeded blog posts.
import { createSitemapXml, normalizeSiteUrl, publicPaths } from '../frontend/scripts/generate-seo-assets.mjs'
import { blogPosts } from '../frontend/src/data/phase4'

describe('generate-seo-assets', () => {
  it('covers every public route', () => {
    const routes = ['/', '/about', '/courses', '/stories', '/team', '/testimonials', '/blog', '/contact']
    for (const route of routes) {
      expect(publicPaths).toContain(route)
    }
  })

  it('lists each seeded blog post exactly once', () => {
    const blogPaths = publicPaths.filter((path: string) => path.startsWith('/blog/'))
    expect(new Set(blogPaths).size).toBe(blogPaths.length)
    expect([...blogPaths].sort()).toEqual(blogPosts.map((post) => `/blog/${post.slug}`).sort())
  })

  it('rejects placeholder or insecure origins', () => {
    expect(normalizeSiteUrl(undefined)).toBeNull()
    expect(() => normalizeSiteUrl('not-a-url')).toThrow()
    expect(() => normalizeSiteUrl('http://omars-hoffnung.ma')).toThrow()
    expect(() => normalizeSiteUrl('https://example.com')).toThrow()
    expect(() => normalizeSiteUrl('https://localhost:5173')).toThrow()
    expect(normalizeSiteUrl('https://www.omars-hoffnung.ma')).toBe('https://www.omars-hoffnung.ma')
  })

  it('builds absolute sitemap URLs', () => {
    const xml = createSitemapXml('https://www.omars-hoffnung.ma')
    expect(xml).toContain('<loc>https://www.omars-hoffnung.ma/courses</loc>')
    expect(xml).toContain('<loc>https://www.omars-hoffnung.ma/blog/der-die-das</loc>')
  })
})
