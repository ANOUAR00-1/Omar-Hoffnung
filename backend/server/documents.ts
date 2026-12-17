import { z } from 'zod'

/**
 * The server-side contract for everything the console stores.
 *
 * This is deliberately a second, independent validation of the same shapes the
 * browser checks: the client's sanitizers make the UI pleasant, this file is
 * what makes the database trustworthy. Anything that reaches a public page is
 * validated here, not there.
 */

export const locales = ['fr', 'en', 'ar'] as const
const localeSchema = z.enum(locales)

const text = (max: number) => z.string().max(max)
const shortText = (max = 200) => z.string().max(max)

/**
 * Images are links, never markup. `javascript:` and `data:` both pass a naive
 * non-empty check and both are refused here: the first executes when someone
 * clicks, the second can carry a payload larger than the row it lands in.
 */
const imageUrl = z
  .string()
  .max(2000)
  .refine((value) => {
    if (!value) return true
    try {
      const url = new URL(value)
      return url.protocol === 'http:' || url.protocol === 'https:'
    } catch {
      return false
    }
  }, 'image links must be http(s) or empty')

// Uploaded library images are resized in the browser and bounded here too.
// Only raster image data is allowed — never text/html or svg payloads.
const dataImageUrl = z
  .string()
  .max(1_500_000)
  .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, 'invalid uploaded image')

const httpsUrl = z.string().max(2000).refine((value) => {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:'
  } catch {
    return false
  }
}, 'must be an https link or empty')

const telephone = z.string().max(64).refine((value) => {
  if (!value) return true
  const url = new URL(value)
  return url.protocol === 'tel:' && /^[+0-9 ().-]+$/.test(decodeURIComponent(url.pathname))
}, 'phone links must use tel: with digits only')

const localized = <T extends z.ZodTypeAny>(schema: T) =>
  z.object({ fr: schema, en: schema, ar: schema })

const recordTranslations = localized(
  z.object({
    title: shortText(),
    label: shortText(120),
    summary: text(4000),
    body: text(40000),
  }),
)

export const recordSchema = z.object({
  id: shortText(80),
  translations: recordTranslations,
  imageUrl,
  status: z.enum(['draft', 'published']),
  rating: z.number().int().min(0).max(5),
  updatedAt: shortText(40),
})

export const recordListSchema = z.array(recordSchema).max(400)

const articleCopy = localized(
  z.object({
    category: shortText(60),
    title: shortText(200),
    excerpt: text(1000),
    imageAlt: text(500),
    intro: text(4000),
    sections: z
      .array(
        z.object({
          heading: shortText(200),
          paragraphs: z.array(text(8000)).max(80),
          list: z.array(text(2000)).max(80).optional(),
        }),
      )
      .max(40),
  }),
)

export const blogPostSchema = z.object({
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be lowercase letters, digits and hyphens'),
  category: z.enum(['basics', 'vocabulary', 'study']),
  publishedAt: shortText(40),
  readMinutes: z.number().int().min(1).max(600),
  image: imageUrl,
  translations: articleCopy,
  status: z.enum(['draft', 'published']),
})

export const blogListSchema = z.array(blogPostSchema).max(400)

/** Landing overrides are dotted paths; the shape is checked, the meaning is not. */
const overrideMap = z.record(z.string().max(200), z.string().max(1_600_000))
export const landingOverridesSchema = z.strictObject({ fr: overrideMap, en: overrideMap, ar: overrideMap })

/**
 * Page composition. Keys are page ids (sparse: only edited pages are stored);
 * section ids are constrained strings because the server stays independent of
 * the client registry. The client drops ids it no longer knows, and the server
 * caps array sizes so a hand-edited document cannot become a payload bomb.
 */
export const pageIds = [
  'home', 'about', 'courses', 'stories', 'team', 'testimonials', 'blog',
  'blogPost', 'contact', 'notFound', 'chrome',
] as const

export const sectionId = z.string().min(1).max(80).regex(/^[a-z][a-z0-9-]*$/, 'invalid section id')
const sectionIds = z.array(sectionId).max(40)
const pageLayout = z.strictObject({ order: sectionIds, hidden: sectionIds })

// Explicit optional keys rather than z.record(z.enum(...)): Zod 3 treats the
// latter as requiring every key, but an untouched page has no entry at all.
export const pagesSchema = z.strictObject({
  home: pageLayout.optional(),
  about: pageLayout.optional(),
  courses: pageLayout.optional(),
  stories: pageLayout.optional(),
  team: pageLayout.optional(),
  testimonials: pageLayout.optional(),
  blog: pageLayout.optional(),
  blogPost: pageLayout.optional(),
  contact: pageLayout.optional(),
  notFound: pageLayout.optional(),
  chrome: pageLayout.optional(),
})

export const mediaEntrySchema = z.object({
  id: shortText(80),
  url: imageUrl.or(dataImageUrl).refine((value) => value.length > 0, 'a media entry needs a link'),
  alt: text(500),
  folder: shortText(80),
  createdAt: shortText(40),
})
export const mediaListSchema = z.array(mediaEntrySchema).max(2000)

export const settingsSchema = z.object({
  general: z.object({
    siteName: shortText(120),
    city: shortText(120),
    phoneDisplay: shortText(60),
    phoneHref: telephone,
    address: localized(text(500)),
    mapsQuery: httpsUrl,
    instagramUrl: httpsUrl,
    instagramHandle: shortText(120),
    // Retired from the console (contact is WhatsApp + phone only); kept
    // optional so settings rows saved before the change still validate.
    contactEmail: z.string().email().max(200).or(z.literal('')).optional(),
  }),
  theme: z.object({ primary: shortText(40), accent: shortText(40), radius: z.number().min(0).max(40) }),
  enabledLocales: z.array(localeSchema).min(1).max(3),
  defaultLocale: localeSchema,
  seo: z.object({
    defaultTitle: shortText(200),
    defaultDescription: text(1000),
    keywords: text(1000),
    '/': z.object({ title: shortText(200), description: text(1000) }),
    '/about': z.object({ title: shortText(200), description: text(1000) }),
    '/courses': z.object({ title: shortText(200), description: text(1000) }),
    '/stories': z.object({ title: shortText(200), description: text(1000) }),
    '/team': z.object({ title: shortText(200), description: text(1000) }),
    '/testimonials': z.object({ title: shortText(200), description: text(1000) }),
    '/blog': z.object({ title: shortText(200), description: text(1000) }),
    '/contact': z.object({ title: shortText(200), description: text(1000) }),
  }),
})

/** Every namespace the console can persist, with the validator its body must pass. */
export const documents = {
  landing: landingOverridesSchema,
  pages: pagesSchema,
  'records.courses': recordListSchema,
  'records.stories': recordListSchema,
  'records.team': recordListSchema,
  'records.testimonials': recordListSchema,
  blog: blogListSchema,
  media: mediaListSchema,
  settings: settingsSchema,
} as const

export type DocumentKey = keyof typeof documents
export const documentKeys = Object.keys(documents) as DocumentKey[]

export function isDocumentKey(value: string): value is DocumentKey {
  return value in documents
}

export function validateDocument(key: DocumentKey, body: unknown) {
  return documents[key].safeParse(body)
}

const publishedOnly = <T extends { status: 'draft' | 'published' }>(items: T[]) =>
  items.filter((item) => item.status === 'published')

/**
 * What an anonymous visitor is allowed to see: published records and posts only,
 * never drafts. The console reads the full documents; the public site reads
 * this projection.
 *
 * A namespace that has never been stored comes back as null rather than empty,
 * so a fresh deployment cannot be mistaken for "the operator deleted
 * everything" and blank the site.
 */
const published = (value: unknown) =>
  Array.isArray(value) ? publishedOnly(value as { status: 'draft' | 'published' }[]) : null

export function projectPublic(docs: Partial<Record<DocumentKey, unknown>>) {
  // `media` is deliberately absent: the library (with its base64 images) is an
  // admin-only document, and public visitors only ever need the URLs referenced
  // by the content they render.
  return {
    landing: docs.landing ?? null,
    pages: docs.pages ?? null,
    settings: docs.settings ?? null,
    records: {
      courses: published(docs['records.courses']),
      stories: published(docs['records.stories']),
      team: published(docs['records.team']),
      testimonials: published(docs['records.testimonials']),
    },
    blog: published(docs.blog),
  }
}
