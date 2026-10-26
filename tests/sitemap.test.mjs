import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { afterEach, describe, expect, it } from 'vitest'
import { createSitemapXml, generateSeoAssets, normalizeSiteUrl, publicPaths } from '../frontend/scripts/generate-seo-assets.mjs'

const temporaryDirectories = []

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })))
})

describe('production sitemap generation', () => {
  it('accepts only a real HTTPS origin', () => {
    expect(normalizeSiteUrl('https://schule.ma/')).toBe('https://schule.ma')
    expect(() => normalizeSiteUrl('http://schule.ma')).toThrow(/HTTPS origin/)
    expect(() => normalizeSiteUrl('https://www.example.com')).toThrow(/real public domain/)
    expect(() => normalizeSiteUrl('https://schule.ma/path')).toThrow(/HTTPS origin/)
  })

  it('generates absolute sitemap URLs for every public route', () => {
    const sitemap = createSitemapXml('https://schule.ma')
    expect(sitemap).toContain('<loc>https://schule.ma/</loc>')
    expect(sitemap).toContain('<loc>https://schule.ma/blog/first-german-phrases</loc>')
    expect(sitemap.match(/<url>/g)).toHaveLength(publicPaths.length)
    expect(sitemap).not.toContain('example.com')
  })

  it('omits the sitemap rather than shipping placeholder URLs without a domain', async () => {
    const distDirectory = await mkdtemp(join(tmpdir(), 'omars-seo-assets-'))
    temporaryDirectories.push(distDirectory)
    const robotsPath = join(distDirectory, 'robots.txt')
    const sitemapPath = join(distDirectory, 'sitemap.xml')
    await writeFile(robotsPath, 'User-agent: *\nAllow: /\nSitemap: https://www.example.com/sitemap.xml\n')
    await writeFile(sitemapPath, '<old-placeholder />')

    const result = await generateSeoAssets({ siteUrl: undefined, distDirectory })

    expect(result.sitemapGenerated).toBe(false)
    await expect(readFile(sitemapPath, 'utf8')).rejects.toMatchObject({ code: 'ENOENT' })
    expect(await readFile(robotsPath, 'utf8')).toBe('User-agent: *\nAllow: /\n')
  })
})
