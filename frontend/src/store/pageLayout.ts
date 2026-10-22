import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { pageById, pageDefinitions, type PageId } from '../data/pageRegistry'
import {
  movableSections,
  resolvePageLayout,
  type PageLayouts,
  type PageSectionLayout,
  type ResolvedPageLayout,
} from '../lib/pageLayout'

/**
 * Operator-authored page composition, one sparse entry per edited page.
 *
 * A page with no entry renders exactly as authored. The first edit stores the
 * page's movable order and its effective hidden list, which is also the moment
 * `defaultHidden` demo sections hand control to the operator. Resetting a page
 * deletes its entry, so the authored layout (and its defaults) comes back.
 *
 * Nothing here invents content: hiding a section only removes it from the page,
 * and the copy stays in the registry so it can be restored.
 */

type PageLayoutState = {
  layouts: PageLayouts
  /** Unpublished local edits; protected from a public `applyRemote`. */
  dirty: boolean
  /** Replaces the movable order for a page; pinned ends are ignored. */
  setOrder: (pageId: PageId, order: readonly string[]) => void
  /** Moves one section one step; `delta` is -1 or 1. */
  move: (pageId: PageId, sectionId: string, delta: number) => void
  toggleHidden: (pageId: PageId, sectionId: string) => void
  /** Restores one section's authored place and authored visibility. */
  resetSection: (pageId: PageId, sectionId: string) => void
  /** Drops the whole page entry, returning it to the authored layout. */
  resetPage: (pageId: PageId) => void
  clearDirty: () => void
  applyRemote: (layouts: unknown) => void
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function uniqueStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const next: string[] = []
  for (const item of value) {
    if (typeof item !== 'string') continue
    const id = item.trim()
    if (id.length === 0 || seen.has(id)) continue
    seen.add(id)
    next.push(id)
  }
  return next
}

function sanitizeLayout(pageId: PageId, raw: unknown): PageSectionLayout | undefined {
  if (!isRecord(raw)) return undefined
  const page = pageById(pageId)
  if (!page) return undefined
  const movable = new Set(page.sections.filter((section) => !section.pin).map((section) => section.id))
  const hideable = new Set(page.sections.filter((section) => !section.required && !section.pin).map((section) => section.id))
  return {
    order: uniqueStrings(raw.order).filter((id) => movable.has(id)),
    hidden: uniqueStrings(raw.hidden).filter((id) => hideable.has(id)),
  }
}

function sanitizeLayouts(raw: unknown): PageLayouts {
  if (!isRecord(raw)) return {}
  const next: PageLayouts = {}
  for (const page of pageDefinitions) {
    if (!(page.id in raw)) continue
    const layout = sanitizeLayout(page.id, raw[page.id])
    if (layout) next[page.id] = layout
  }
  return next
}

/** The page's current layout as a storable entry. */
function effectiveLayout(pageId: PageId, layouts: PageLayouts): PageSectionLayout {
  const resolved = resolvePageLayout(pageId, layouts)
  return {
    order: resolved.sections.filter((section) => !section.pin).map((section) => section.id),
    hidden: resolved.hidden,
  }
}

export const usePageLayoutStore = create<PageLayoutState>()(persist((set) => ({
  layouts: {},
  dirty: false,
  clearDirty: () => set({ dirty: false }),
  setOrder: (pageId, order) => set((state) => {
    const current = effectiveLayout(pageId, state.layouts)
    const draft = sanitizeLayout(pageId, { order, hidden: current.hidden })
    if (!draft) return state
    // Store the resolved order, so a partial list from the console cannot leave
    // sections without a place; later resets can then move ids by index.
    const resolved = resolvePageLayout(pageId, { ...state.layouts, [pageId]: draft })
    const next: PageSectionLayout = {
      order: resolved.sections.filter((section) => !section.pin).map((section) => section.id),
      hidden: resolved.hidden,
    }
    return { layouts: { ...state.layouts, [pageId]: next }, dirty: true }
  }),
  move: (pageId, sectionId, delta) => set((state) => {
    const current = effectiveLayout(pageId, state.layouts)
    const from = current.order.indexOf(sectionId)
    if (from < 0) return state
    const to = from + delta
    if (to < 0 || to >= current.order.length) return state
    const order = [...current.order]
    ;[order[from], order[to]] = [order[to], order[from]]
    return { layouts: { ...state.layouts, [pageId]: { order, hidden: current.hidden } }, dirty: true }
  }),
  toggleHidden: (pageId, sectionId) => set((state) => {
    const section = pageById(pageId)?.sections.find((entry) => entry.id === sectionId)
    if (!section || section.required || section.pin) return state
    const current = effectiveLayout(pageId, state.layouts)
    const hidden = current.hidden.includes(sectionId)
      ? current.hidden.filter((id) => id !== sectionId)
      : [...current.hidden, sectionId]
    return { layouts: { ...state.layouts, [pageId]: { order: current.order, hidden } }, dirty: true }
  }),
  resetSection: (pageId, sectionId) => set((state) => {
    const section = pageById(pageId)?.sections.find((entry) => entry.id === sectionId)
    if (!section || section.pin) return state
    const current = effectiveLayout(pageId, state.layouts)
    const authored = movableSections(pageId).map((entry) => entry.id)
    const rest = current.order.filter((id) => id !== sectionId)
    const authoredIndex = authored.indexOf(sectionId)
    const target = authoredIndex < 0 ? rest.length : Math.min(Math.max(authoredIndex, 0), rest.length)
    const order = [...rest.slice(0, target), sectionId, ...rest.slice(target)]
    const hidden = new Set(current.hidden)
    hidden.delete(sectionId)
    if (section.defaultHidden) hidden.add(sectionId)
    return { layouts: { ...state.layouts, [pageId]: { order, hidden: [...hidden] } }, dirty: true }
  }),
  resetPage: (pageId) => set((state) => {
    if (!(pageId in state.layouts)) return state
    const layouts = { ...state.layouts }
    delete layouts[pageId]
    return { layouts, dirty: true }
  }),
  applyRemote: (layouts) => set({ layouts: sanitizeLayouts(layouts), dirty: false }),
}), {
  name: 'oh-page-layout',
  version: 1,
  // `dirty` is carried explicitly: persist rebuilds state from these helpers on
  // hydration, and losing the flag would let a public tab overwrite local edits.
  migrate: (persisted) => ({
    layouts: sanitizeLayouts((persisted as { layouts?: unknown } | undefined)?.layouts),
    dirty: (persisted as { dirty?: unknown } | undefined)?.dirty === true,
  }),
  merge: (persisted, current) => (isRecord(persisted)
    ? { ...current, layouts: sanitizeLayouts(persisted.layouts), dirty: persisted.dirty === true }
    : current),
}))

/** Resolves one page against the stored layouts and re-reads on every edit. */
export function usePageLayout(pageId: PageId): ResolvedPageLayout {
  const layouts = usePageLayoutStore((state) => state.layouts)
  return useMemo(() => resolvePageLayout(pageId, layouts), [pageId, layouts])
}
