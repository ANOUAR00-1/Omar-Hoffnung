import type { Locale } from '../data/content'
import { pageDefinitions, publicRoutes, type CopyField } from '../data/pageRegistry'
import { landingFieldDefault } from './landingResolver'
import { resolvePageLayout } from './pageLayout'

/**
 * Dev-only demo data for the Pages console. Everything written here is clearly
 * labelled QA text: no real testimonial, identity, price or figure is invented.
 * It writes the same localStorage documents the real stores use, then reloads.
 */

const COPY_KEY = 'oh-landing-content'
const LAYOUT_KEY = 'oh-page-layout'
const contentLocales: Locale[] = ['fr', 'en', 'ar']

const prefix: Record<Locale, string> = { fr: '[QA] ', en: '[QA] ', ar: '[تجربة] ' }
const clipName: Record<Locale, string> = {
  fr: 'Extrait de démonstration',
  en: 'Demo clip',
  ar: 'مقطع تجريبي',
}

// A Creative-Commons sample clip: enough to make the video band render, with a
// label that says plainly it is a demonstration, never a learner testimonial.
const DEMO_YOUTUBE_ID = 'aqz-KE-bpKQ'

// Bands that the seed deliberately keeps visible so the demo video can be seen.
const NEVER_HIDE = new Set(['video', 'video-testimonials'])

function demoValue(field: CopyField, locale: Locale, sequence: number): string {
  const path = field.path

  // Image slots keep their authored photos; no new external links are injected.
  if (path.startsWith('img.') || /^hero\.\d+\.image$/.test(path)) {
    return landingFieldDefault(locale, path)
  }
  if (field.kind === 'select') return publicRoutes[0]

  // Prices and published figures are never fabricated.
  if (/^l\.(metrics|stats)\./.test(path) || /cards\.pricing\.value$/.test(path)) {
    return landingFieldDefault(locale, path)
  }

  if (/^v\.entries\.\d+\.youtubeId$/.test(path)) return DEMO_YOUTUBE_ID
  if (/^v\.entries\.\d+\.name$/.test(path)) return clipName[locale]
  if (/^v\.entries\.\d+\.level$/.test(path)) return 'QA'

  const text = `${prefix[locale]}${field.role} ${locale.toUpperCase()} ${String(sequence).padStart(3, '0')}`
  return text.slice(0, Math.max(1, field.max))
}

function demoLayouts() {
  const layouts: Record<string, { order: string[]; hidden: string[] }> = {}

  for (const page of pageDefinitions) {
    const authored = resolvePageLayout(page.id, {})
    const movable = authored.sections.filter((section) => !section.pin).map((section) => section.id)
    const hideable = authored.sections
      .filter((section) => !section.required && !section.pin && !NEVER_HIDE.has(section.id))
      .map((section) => section.id)

    if (movable.length < 2 && hideable.length === 0) continue

    const order = [...movable]
    if (order.length >= 2) [order[0], order[1]] = [order[1], order[0]]
    layouts[page.id] = { order, hidden: hideable.slice(0, 2) }
  }

  return layouts
}

export function hasLocalDemo(): boolean {
  return localStorage.getItem(COPY_KEY) !== null || localStorage.getItem(LAYOUT_KEY) !== null
}

export function buildDemoSeed(): {
  overrides: Record<Locale, Record<string, string>>
  layouts: Record<string, { order: string[]; hidden: string[] }>
} {
  const overrides: Record<Locale, Record<string, string>> = { fr: {}, en: {}, ar: {} }
  const fields = pageDefinitions.flatMap((page) => page.sections.flatMap((section) => section.fields))
  const seen = new Set<string>()

  fields.forEach((field, index) => {
    if (seen.has(field.path)) return
    seen.add(field.path)
    for (const locale of contentLocales) {
      const value = demoValue(field, locale, index + 1)
      if (value) overrides[locale][field.path] = value
    }
  })

  return { overrides, layouts: demoLayouts() }
}

/** Fills the browser with QA copy and a visibly edited composition. */
export function seedLocalDemo(): void {
  const { overrides, layouts } = buildDemoSeed()
  localStorage.setItem(COPY_KEY, JSON.stringify({ state: { overrides }, version: 1 }))
  localStorage.setItem(LAYOUT_KEY, JSON.stringify({ state: { layouts, dirty: true }, version: 1 }))
  window.location.reload()
}

/** Clears only the two demo documents, restoring authored copy and order. */
export function clearLocalDemo(): void {
  localStorage.removeItem(COPY_KEY)
  localStorage.removeItem(LAYOUT_KEY)
  window.location.reload()
}
