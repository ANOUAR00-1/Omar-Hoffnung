import type { CopyField, PageId } from './pageRegistry'

/**
 * Essential pages shown in the buyer-facing /admin/pages directory.
 * Other pages (notFound, chrome, blogPost template) are hidden.
 */
export const BUYER_PAGE_IDS: readonly PageId[] = [
  'home',
  'about',
  'courses',
  'stories',
  'team',
  'testimonials',
  'blog',
  'contact',
]

/**
 * Sections removed from the buyer admin interface per page.
 * Their content and public layout remain intact with authored defaults.
 */
export const HIDDEN_ADMIN_SECTION_IDS: Partial<Record<PageId, readonly string[]>> = {
  home: [
    'metrics',
    'facts',
    'about',
    'programs',
    'course-prospectus',
    'group-schedules',
    'why',
    'testimonials',
    'visit',
    'faq',
    'cta',
  ],
  // About: keep hero (bg image) + story (scene image); hide text-only sections
  about: ['values', 'campus', 'cta'],
  // Courses: keep hero only (background image); hide all text sections
  courses: ['levels', 'method', 'faq', 'cta'],
  // Stories: keep hero + community (social photo); hide catalog UI strings + cta
  stories: ['catalog', 'cta'],
  // Team: keep hero only; grid is text-only (no member photos in registry)
  team: ['grid', 'cta'],
  // Testimonials: keep hero + video testimonials; hide text reviews + cta
  testimonials: ['reviews', 'cta'],
  // Blog: keep hero only; articles is a UI/text section
  blog: ['articles'],
}

/**
 * Checks if a section should be shown in the buyer admin console.
 */
export function isBuyerSectionVisible(pageId: PageId, sectionId: string): boolean {
  const hidden = HIDDEN_ADMIN_SECTION_IDS[pageId]
  if (hidden && hidden.includes(sectionId)) {
    return false
  }
  return true
}

/**
 * Technical / internal roles hidden from the buyer editor.
 * Public site continues to use authored defaults for these.
 */
const HIDDEN_FIELD_ROLES = new Set<CopyField['role']>([
  'aria',
  'ctaTarget',
  'placeholder',
  'error',
])

/**
 * Returns the simplified, buyer-editable fields for a given page + section.
 * - Home Hero: strictly image-only (3 slide images).
 * - About Hero: strictly image-only (hero background).
 * - Home Journey: strictly image-only (milestone background images).
 * - Home Video Testimonials: student name, badge, video upload/URL, and thumbnail image.
 * - Other sections: exclude developer-only roles (aria, ctaTarget, etc.).
 */
export function getBuyerSectionFields(
  pageId: PageId,
  sectionId: string,
  fields: CopyField[],
): CopyField[] {
  if (pageId === 'home' && sectionId === 'hero') {
    return fields.filter((f) => f.role === 'image')
  }

  if (pageId === 'about' && sectionId === 'hero') {
    return fields.filter((f) => f.role === 'image')
  }

  if (pageId === 'home' && sectionId === 'showcase') {
    // 4 gallery images and their corresponding display labels/badges
    const allowed = new Set([
      'img.showcase.0',
      'l.home.showcaseImg1',
      'img.showcase.1',
      'l.home.showcaseImg2Badge',
      'img.showcase.2',
      'img.showcase.3',
      'l.home.showcaseImg4',
    ])
    return fields.filter((f) => allowed.has(f.path))
  }

  if (pageId === 'home' && sectionId === 'journey') {
    return fields.filter((f) => f.role === 'image')
  }

  if (
    (pageId === 'home' && sectionId === 'video-testimonials') ||
    (pageId === 'testimonials' && sectionId === 'video')
  ) {
    // Keep only the 4 student card fields (name, badge, youtubeId/video, thumbnail)
    return fields.filter((f) => {
      if (f.path.startsWith('v.header.')) return false
      return ['title', 'badge', 'value', 'image'].includes(f.role)
    })
  }

  // All other pages with image-bearing sections: keep image role only
  if (
    (pageId === 'courses' && sectionId === 'hero') ||
    (pageId === 'about' && sectionId === 'story') ||
    (pageId === 'stories' && sectionId === 'hero') ||
    (pageId === 'stories' && sectionId === 'community') ||
    (pageId === 'team' && sectionId === 'hero') ||
    (pageId === 'testimonials' && sectionId === 'hero') ||
    (pageId === 'blog' && sectionId === 'hero')
  ) {
    return fields.filter((f) => f.role === 'image')
  }

  return fields.filter((f) => !HIDDEN_FIELD_ROLES.has(f.role))
}
