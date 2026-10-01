import { readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const publicPaths = [
  '/',
  '/about',
  '/courses',
  '/stories',
  '/team',
  '/testimonials',
  '/blog',
  '/blog/first-german-phrases',
  '/blog/der-die-das',
  '/blog/sein-und-haben',
  '/blog/german-pronunciation',
  '/blog/build-a-vocabulary-routine',
  '/blog/practice-german-every-day',
  '/contact',
]

export function normalizeSiteUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null

  let url
  try {
    url = new URL(value.trim())
  } catch {
    throw new Error('SITE_URL must be a valid absolute URL.')
  }

  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be an HTTPS origin, e.g. https://www.omars-hoffnung.ma')
  }
  const hostname = url.hostname.toLowerCase()
  const reservedHost = hostname === 'example.com'
    || hostname.endsWith('.example.com')
    || hostname.endsWith('.example')
    || hostname.endsWith('.test')
    || hostname.endsWith('.invalid')
  if (/^(localhost|127\.|0\.0\.0\.0)/i.test(hostname) || reservedHost) {
    throw new Error('SITE_URL must be the real public domain, not a local or reserved example host.')
  }

  return url.origin
}

export function createSitemapXml(siteUrl) {
  const origin = normalizeSiteUrl(siteUrl)
  if (!origin) throw new Error('A real SITE_URL is required to generate sitemap.xml.')
  const urls = publicPaths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export async function generateSeoAssets({ siteUrl, distDirectory = resolve(process.cwd(), 'dist') }) {
  const sitemapPath = resolve(distDirectory, 'sitemap.xml')
  const robotsPath = resolve(distDirectory, 'robots.txt')
  const origin = normalizeSiteUrl(siteUrl)
  const currentRobots = await readFile(robotsPath, 'utf8').catch(() => 'User-agent: *\nAllow: /\n')
  const robotsWithoutSitemap = currentRobots.replace(/^Sitemap:\s*.*\r?\n?/gim, '').trimEnd()

  if (!origin) {
    await rm(sitemapPath, { force: true })
    await writeFile(robotsPath, `${robotsWithoutSitemap}\n`, 'utf8')
    console.warn('SITE_URL is not configured; omitted sitemap.xml instead of publishing placeholder URLs.')
    return { sitemapGenerated: false }
  }

  await writeFile(sitemapPath, createSitemapXml(origin), 'utf8')
  await writeFile(robotsPath, `${robotsWithoutSitemap}\nSitemap: ${origin}/sitemap.xml\n`, 'utf8')
  return { sitemapGenerated: true, origin }
}

const invokedAsScript = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url
if (invokedAsScript) {
  await generateSeoAssets({ siteUrl: process.env.SITE_URL || process.env.VITE_SITE_URL })
}
