import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Locale } from '../data/content'

/**
 * Operator edits for the public landing page, as a sparse override map.
 *
 * The authored copy (`landingCopy.ts`, `content.ts`, `phase4.ts`, `heroSlides.ts`)
 * stays the source of truth and the fallback for every field: only the slots the
 * school actually changes are stored, keyed by dotted path. An empty value means
 * "use the authored text", so a cleared field can never render blank, and
 * resetting one field never touches the others.
 */
export type LandingOverrides = Record<Locale, Record<string, string>>

const locales: Locale[] = ['fr', 'en', 'ar']

const emptyOverrides = (): LandingOverrides => ({ fr: {}, en: {}, ar: {} })

const cloneOverrides = (overrides: LandingOverrides): LandingOverrides => ({
  fr: { ...overrides.fr },
  en: { ...overrides.en },
  ar: { ...overrides.ar },
})

function sameOverrides(a: LandingOverrides, b: LandingOverrides): boolean {
  return locales.every((locale) => {
    const left = a[locale] ?? {}
    const right = b[locale] ?? {}
    const keys = Object.keys(left)
    if (keys.length !== Object.keys(right).length) return false
    return keys.every((key) => left[key] === right[key])
  })
}

/**
 * `dirty` is what the console reports as unpublished work: the working copy
 * differs from what the server was last given. Reverting an edit made since
 * the last publish leaves nothing to send, but restoring a field that was
 * already published is still a change the public site has to receive.
 */
const differsFromPublished = (overrides: LandingOverrides, baseline: LandingOverrides) =>
  !sameOverrides(overrides, baseline)

function isFilledText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function sanitizeOverrideMap(value: unknown): Record<string, string> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => isFilledText(entry[1])),
  )
}

// Returns a state patch, not the map itself: persist spreads this over the
// current state, so the shape has to be `{ overrides, dirty }`.
function sanitizeLandingState(persisted: unknown): {
  overrides: LandingOverrides
  baseline: LandingOverrides
  dirty: boolean
} {
  const state = (typeof persisted === 'object' && persisted !== null ? persisted : {}) as Partial<{
    overrides: Record<string, unknown>
    baseline: Record<string, unknown> | null
    dirty: unknown
  }>
  const next = emptyOverrides()
  const baseline = emptyOverrides()
  for (const locale of locales) {
    next[locale] = sanitizeOverrideMap(state.overrides?.[locale])
    baseline[locale] = sanitizeOverrideMap(state.baseline?.[locale])
  }
  // A payload written before the baseline existed still carries its `dirty`
  // flag; keep it so unpublished work is never silently reported as published.
  const dirty = state.dirty === true || differsFromPublished(next, baseline)
  return { overrides: next, baseline, dirty }
}

/**
 * The console used to expose three hero fields per language on `/admin/content`.
 * Those edits are carried into the path namespace on first run so nobody loses
 * work they already made.
 */
function inheritLegacyHeroOverrides(): LandingOverrides {
  const next = emptyOverrides()
  try {
    const raw = localStorage.getItem('oh-admin-content')
    if (!raw) return next
    const legacy = (JSON.parse(raw) as { state?: { heroOverrides?: Record<string, unknown> } })?.state?.heroOverrides
    if (typeof legacy !== 'object' || legacy === null) return next
    for (const locale of locales) {
      const hero = legacy[locale] as { titleLead?: unknown; titleAccent?: unknown; body?: unknown } | undefined
      if (!hero) continue
      const fields: Record<string, string> = {}
      if (isFilledText(hero.titleLead)) fields['hero.0.titleLead'] = hero.titleLead.trim()
      if (isFilledText(hero.titleAccent)) fields['hero.0.titleAccent'] = hero.titleAccent.trim()
      if (isFilledText(hero.body)) fields['hero.0.body'] = hero.body.trim()
      next[locale] = fields
    }
  } catch {
    return emptyOverrides()
  }
  return next
}

type LandingContentState = {
  overrides: LandingOverrides
  /** The overrides the server holds: the last published or pulled copy. */
  baseline: LandingOverrides
  /** Unpublished local edits; protects them from a public `applyRemote`. */
  dirty: boolean
  setField: (locale: Locale, path: string, value: string) => void
  clearField: (locale: Locale, path: string) => void
  clearPaths: (locale: Locale, paths: readonly string[]) => void
  clearDirty: () => void
  applyRemote: (overrides: unknown) => void
}

export const useLandingContent = create<LandingContentState>()(persist((set) => ({
  overrides: inheritLegacyHeroOverrides(),
  baseline: emptyOverrides(),
  dirty: false,
  // Called once a publish reached the server: what is stored now is what the
  // public site shows, so it becomes the reference for later edits.
  clearDirty: () => set((state) => ({ dirty: false, baseline: cloneOverrides(state.overrides) })),
  setField: (locale, path, value) => set((state) => {
    const next = { ...state.overrides[locale] }
    // Blank input = revert to the authored copy, never a blank heading on the site.
    if (value.trim().length === 0) delete next[path]
    else next[path] = value.trim()
    const overrides = { ...state.overrides, [locale]: next }
    return { overrides, dirty: differsFromPublished(overrides, state.baseline) }
  }),
  clearField: (locale, path) => set((state) => {
    if (!(path in state.overrides[locale])) return state
    const next = { ...state.overrides[locale] }
    delete next[path]
    const overrides = { ...state.overrides, [locale]: next }
    return { overrides, dirty: differsFromPublished(overrides, state.baseline) }
  }),
  clearPaths: (locale, paths) => set((state) => {
    const next = { ...state.overrides[locale] }
    let changed = false
    for (const path of paths) {
      if (path in next) {
        delete next[path]
        changed = true
      }
    }
    if (!changed) return state
    const overrides = { ...state.overrides, [locale]: next }
    return { overrides, dirty: differsFromPublished(overrides, state.baseline) }
  }),
  applyRemote: (overrides) => {
    const sanitized = sanitizeLandingState({ overrides })
    set({ overrides: sanitized.overrides, baseline: cloneOverrides(sanitized.overrides), dirty: false })
  },
}), {
  name: 'oh-landing-content',
  version: 1,
  migrate: (persisted) => sanitizeLandingState(persisted),
  merge: (persisted, current) => (typeof persisted === 'object' && persisted !== null
    ? { ...current, ...sanitizeLandingState(persisted) }
    : current),
}))

/** Reads a stored path, falling back to the authored value. */
export function resolveLandingField(
  overrides: Record<string, string>,
  path: string,
  fallback: string,
): string {
  const value = overrides[path]
  return value && value.trim().length > 0 ? value : fallback
}
