import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { content, classroomImages, type Locale } from '../data/content'
import { blogPosts as seedBlogPosts, type BlogPost } from '../data/phase4'
import { heroSlides } from '../data/heroSlides'
import { seedDemoRecords } from '../data/demoRecords'
import { newId } from '../lib/id'

export type AdminCollection = 'courses' | 'stories' | 'team' | 'testimonials'
export type PublishState = 'draft' | 'published'
export type LocalizedAdminText = { title: string; label: string; summary: string; body: string }
export type AdminRecord = {
  id: string
  translations: Record<Locale, LocalizedAdminText>
  imageUrl: string
  status: PublishState
  rating: number
  updatedAt: string
}
export type ManagedBlogPost = BlogPost & { status: PublishState }
export type AdminActivity = { id: string; action: 'created' | 'updated' | 'deleted'; item: string; at: string }
export type HeroOverride = { titleLead: string; titleAccent: string; body: string }

const locales: Locale[] = ['fr', 'en', 'ar']

function seedCourseRecords(): AdminRecord[] {
  return content.fr.courses.levels.map((course, index) => ({
    id: `course-${course.code.toLowerCase().replace('/', '-')}`,
    translations: Object.fromEntries(locales.map((locale) => {
      const level = content[locale].courses.levels[index]
      return [locale, { title: level.name, label: level.code, summary: level.focus, body: level.body }]
    })) as Record<Locale, LocalizedAdminText>,
    imageUrl: classroomImages.lesson,
    status: 'published',
    rating: 0,
    updatedAt: new Date().toISOString(),
  }))
}

function seedHeroOverrides(): Record<Locale, HeroOverride> {
  return Object.fromEntries(locales.map((locale) => {
    const firstSlide = heroSlides[locale][0]
    return [locale, { titleLead: firstSlide.titleLead, titleAccent: firstSlide.titleAccent, body: firstSlide.body.map((part) => part.text).join('') }]
  })) as Record<Locale, HeroOverride>
}

function createActivity(action: AdminActivity['action'], item: string): AdminActivity {
  return { id: newId(), action, item, at: new Date().toISOString() }
}

const blankAdminText: LocalizedAdminText = { title: '', label: '', summary: '', body: '' }

function isStoredRecord(value: unknown): value is AdminRecord {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return typeof record.id === 'string' && typeof record.translations === 'object' && record.translations !== null
}

function withCompleteTranslations(record: AdminRecord): AdminRecord {
  return {
    ...record,
    translations: {
      fr: { ...blankAdminText, ...record.translations.fr },
      en: { ...blankAdminText, ...record.translations.en },
      ar: { ...blankAdminText, ...record.translations.ar },
    },
  }
}

function isStoredBlogPost(value: unknown): value is ManagedBlogPost {
  if (typeof value !== 'object' || value === null) return false
  const post = value as Record<string, unknown>
  return typeof post.slug === 'string' && post.slug.length > 0
    && typeof post.translations === 'object' && post.translations !== null
}

// Stored data outlives code changes: sanitize old localStorage payloads so a
// shape change can't strand the admin panel on unreadable state.
function sanitizePersistedAdminContent(persisted: unknown) {
  const state = (typeof persisted === 'object' && persisted !== null ? persisted : {}) as Partial<{
    records: Record<AdminCollection, AdminRecord[]>
    blogPosts: ManagedBlogPost[]
    heroOverrides: Record<Locale, HeroOverride>
    activities: AdminActivity[]
  }>
  const seeds = seedHeroOverrides()
  const starterRecords = seedDemoRecords()
  const collections = ['courses', 'stories', 'team', 'testimonials'] as AdminCollection[]
  const records = Object.fromEntries(collections.map((collection) => {
    const list = Array.isArray(state.records?.[collection]) ? state.records?.[collection] ?? [] : []
    const valid = list.filter(isStoredRecord).map(withCompleteTranslations)
    // Integrity rule: records that ship as examples (id prefixed `demo-`) are
    // never published. Earlier versions published them, so demote any that are
    // still stored to draft. Admin-authored records (generated ids) are kept
    // exactly as the school set them.
    const sanitized = valid.map((item) => item.id.startsWith('demo-') && item.status === 'published'
      ? { ...item, status: 'draft' as const }
      : item)
    // Example content refills only an empty starter collection, so the admin
    // editor is never blank; because the seeds are drafts, the public pages
    // stay honest either way.
    const isStarterCollection = collection !== 'courses'
    const needsStarter = isStarterCollection && sanitized.length === 0
    return [collection, needsStarter ? starterRecords[collection] : sanitized]
  })) as Record<AdminCollection, AdminRecord[]>
  return {
    records,
    blogPosts: Array.isArray(state.blogPosts) ? state.blogPosts.filter(isStoredBlogPost) : [],
    heroOverrides: Object.fromEntries(locales.map((locale) => {
      const stored = state.heroOverrides?.[locale] as (Partial<HeroOverride> & { title?: string }) | undefined
      const seed = seeds[locale]
      // v3 stored a single `title`; carry a custom value onto the accent line
      // so an existing admin edit survives the migration.
      const storedAccent = typeof stored?.titleAccent === 'string' && stored.titleAccent
        ? stored.titleAccent
        : typeof stored?.title === 'string' && stored.title ? stored.title : seed.titleAccent
      return [locale, {
        titleLead: typeof stored?.titleLead === 'string' && stored.titleLead ? stored.titleLead : seed.titleLead,
        titleAccent: storedAccent,
        body: typeof stored?.body === 'string' && stored.body ? stored.body : seed.body,
      }]
    })) as Record<Locale, HeroOverride>,
    activities: Array.isArray(state.activities) ? state.activities.slice(0, 12) : [],
  }
}

type AdminContentState = {
  records: Record<AdminCollection, AdminRecord[]>
  blogPosts: ManagedBlogPost[]
  heroOverrides: Record<Locale, HeroOverride>
  activities: AdminActivity[]
  saveRecord: (collection: AdminCollection, record: AdminRecord) => void
  deleteRecord: (collection: AdminCollection, id: string) => void
  saveBlogPost: (post: ManagedBlogPost) => void
  deleteBlogPost: (slug: string) => void
  saveHeroOverride: (locale: Locale, override: HeroOverride) => void
}

export const useAdminContent = create<AdminContentState>()(persist((set) => ({
  records: { courses: seedCourseRecords(), ...seedDemoRecords() },
  blogPosts: seedBlogPosts.map((post) => ({ ...post, status: 'published' })),
  heroOverrides: seedHeroOverrides(),
  activities: [],
  saveRecord: (collection, record) => set((state) => {
    const exists = state.records[collection].some((item) => item.id === record.id)
    const title = record.translations.fr.title || record.translations.en.title || record.translations.ar.title
    return {
      records: {
        ...state.records,
        [collection]: exists
          ? state.records[collection].map((item) => item.id === record.id ? record : item)
          : [record, ...state.records[collection]],
      },
      activities: [createActivity(exists ? 'updated' : 'created', title), ...state.activities].slice(0, 12),
    }
  }),
  deleteRecord: (collection, id) => set((state) => {
    const record = state.records[collection].find((item) => item.id === id)
    if (!record) return state
    const title = record.translations.fr.title || record.translations.en.title || record.translations.ar.title
    return {
      records: { ...state.records, [collection]: state.records[collection].filter((item) => item.id !== id) },
      activities: [createActivity('deleted', title), ...state.activities].slice(0, 12),
    }
  }),
  saveBlogPost: (post) => set((state) => {
    const exists = state.blogPosts.some((item) => item.slug === post.slug)
    const title = post.translations.fr.title || post.translations.en.title || post.translations.ar.title
    return {
      blogPosts: exists ? state.blogPosts.map((item) => item.slug === post.slug ? post : item) : [post, ...state.blogPosts],
      activities: [createActivity(exists ? 'updated' : 'created', title), ...state.activities].slice(0, 12),
    }
  }),
  deleteBlogPost: (slug) => set((state) => {
    const post = state.blogPosts.find((item) => item.slug === slug)
    if (!post) return state
    const title = post.translations.fr.title || post.translations.en.title || post.translations.ar.title
    return {
      blogPosts: state.blogPosts.filter((item) => item.slug !== slug),
      activities: [createActivity('deleted', title), ...state.activities].slice(0, 12),
    }
  }),
  saveHeroOverride: (locale, override) => set((state) => ({
    heroOverrides: { ...state.heroOverrides, [locale]: override },
    activities: [createActivity('updated', 'Accueil · Hero'), ...state.activities].slice(0, 12),
  })),
}), {
  name: 'oh-admin-content',
  version: 5,
  // `migrate` handles older payloads; `merge` re-runs the same sanitizer on every
  // hydration so a partial or hand-edited payload can never reach the pages with
  // a missing collection key (that used to white-screen the public site).
  migrate: (persisted) => sanitizePersistedAdminContent(persisted),
  // Only a stored payload is sanitized. With nothing stored, zustand still calls
  // `merge` (with `undefined`), and sanitizing that would replace the seeded
  // courses/blog posts with empty lists on a first visit.
  merge: (persisted, current) => (typeof persisted === 'object' && persisted !== null
    ? { ...current, ...sanitizePersistedAdminContent(persisted) }
    : current),
}))

export function getLocalizedAdminText(record: AdminRecord, locale: Locale): LocalizedAdminText {
  const primary = record.translations[locale]
  const fallbackLocales: Locale[] = locale === 'fr' ? ['en', 'ar'] : ['fr', locale === 'en' ? 'ar' : 'en']
  const findValue = (key: keyof LocalizedAdminText) => primary[key] || fallbackLocales.map((fallback) => record.translations[fallback][key]).find(Boolean) || ''
  return { title: findValue('title'), label: findValue('label'), summary: findValue('summary'), body: findValue('body') }
}
