import { pageById, type PageId, type PageSectionDef } from '../data/pageRegistry'

/**
 * Composition for a public page: which sections render, and in what order.
 *
 * The registry stays the authoring source of truth. A stored layout only names
 * the ids it moves or hides; everything it leaves out keeps its authored place.
 * Resolution is pure so the public pages, the console preview and the tests all
 * read the same answer.
 *
 * Pinned sections (the opening banner and the closing invitation) are structural
 * and never move or hide. Required sections always render. `defaultHidden`
 * applies only until the operator saves a layout for that page: from then on the
 * page's own `hidden` list decides.
 */

export type PageSectionLayout = {
  /** Display order of the movable sections. Pinned ids are stripped. */
  order: string[]
  /** Sections the operator hid. Required and pinned ids are stripped. */
  hidden: string[]
}

export type PageLayouts = Partial<Record<PageId, PageSectionLayout>>

export type ResolvedPageSection = {
  id: string
  hidden: boolean
  required: boolean
  pin?: 'first' | 'last'
}

export type ResolvedPageLayout = {
  pageId: PageId
  /** Every section in display order, hidden ones included. */
  sections: ResolvedPageSection[]
  /** Display order of every id, hidden ones included. */
  order: string[]
  /** Ids that render, in display order. */
  visible: string[]
  /** Effective hidden ids. */
  hidden: string[]
  /** True while the page still uses its authored layout. */
  authored: boolean
}

const EMPTY_LAYOUT: Omit<ResolvedPageLayout, 'pageId'> = {
  sections: [],
  order: [],
  visible: [],
  hidden: [],
  authored: true,
}

/** Sections that may move: everything except the pinned ends. */
export function movableSections(pageId: PageId): PageSectionDef[] {
  return pageById(pageId)?.sections.filter((section) => !section.pin) ?? []
}

/** Authored order of the movable sections. */
export function authoredOrder(pageId: PageId): string[] {
  return movableSections(pageId).map((section) => section.id)
}

/** Sections the operator is allowed to hide. */
export function hideableSections(pageId: PageId): PageSectionDef[] {
  return pageById(pageId)?.sections.filter((section) => !section.required && !section.pin) ?? []
}

function unique(values: readonly string[]): string[] {
  const seen = new Set<string>()
  const next: string[] = []
  for (const value of values) {
    if (seen.has(value)) continue
    seen.add(value)
    next.push(value)
  }
  return next
}

/**
 * Applies a stored layout over the registry for one page.
 *
 * - Unknown ids are dropped, so a stale payload cannot invent a section.
 * - Ids missing from `order` are appended in authored order, so a section added
 *   to the registry after a layout was saved still appears.
 * - Pinned sections are placed at their ends regardless of the stored order.
 * - Hidden ids must still exist, and can never hide a required or pinned section.
 */
export function resolvePageLayout(pageId: PageId, layouts: PageLayouts = {}): ResolvedPageLayout {
  const page = pageById(pageId)
  if (!page) return { ...EMPTY_LAYOUT, pageId }

  const first = page.sections.filter((section) => section.pin === 'first')
  const last = page.sections.filter((section) => section.pin === 'last')
  const movable = page.sections.filter((section) => !section.pin)
  const movableIds = new Set(movable.map((section) => section.id))
  const knownIds = new Set(page.sections.map((section) => section.id))
  const anchored = new Set(page.sections.filter((section) => section.required || section.pin).map((section) => section.id))

  const stored = layouts[pageId]
  const ordered = stored
    ? unique(stored.order).filter((id) => movableIds.has(id))
    : []
  const placed = new Set(ordered)
  for (const section of movable) {
    if (!placed.has(section.id)) ordered.push(section.id)
  }

  // Without a saved layout the demo-only sections stay hidden; once the
  // operator saves one, their hidden list becomes the whole truth.
  const hiddenSource = stored ? stored.hidden : page.sections.filter((section) => section.defaultHidden).map((section) => section.id)
  const hidden = new Set(unique(hiddenSource).filter((id) => knownIds.has(id) && !anchored.has(id)))

  const sections: ResolvedPageSection[] = [...first, ...ordered.map((id) => page.sections.find((section) => section.id === id)!), ...last]
    .map((section) => ({
      id: section.id,
      hidden: hidden.has(section.id),
      required: Boolean(section.required),
      pin: section.pin,
    }))

  return {
    pageId,
    sections,
    order: sections.map((section) => section.id),
    visible: sections.filter((section) => !section.hidden).map((section) => section.id),
    hidden: sections.filter((section) => section.hidden).map((section) => section.id),
    authored: stored === undefined,
  }
}
