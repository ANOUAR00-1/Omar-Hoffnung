import type { CopyField, PageId } from '../data/pageRegistry'

/**
 * Path-derived, per-page+section field groups. Keys are never built from live
 * values (those change while typing), and grouping is scoped to one section so
 * the same path on another page keeps its own independent groups.
 */

export const GROUP_LABEL_KEYS = [
  'slide', 'metric', 'photo', 'cohort', 'story', 'question', 'step', 'item',
  'intro', 'header', 'details', 'features', 'callToAction', 'overview',
  'days', 'links', 'legal', 'controls', 'text', 'actions',
  'media', 'setup', 'panel', 'shared', 'part',
  'certification', 'duration', 'schedule', 'pricing',
  'content', 'buttons', 'image', 'advanced', 'settings',
] as const

export type GroupLabelKey = (typeof GROUP_LABEL_KEYS)[number]

export type FieldGroup = {
  id: string
  labelKey: GroupLabelKey
  labelArgs?: (string | number)[]
  fields: CopyField[]
  count: number
  children?: FieldGroup[]
}

type Bucket = { id: string; labelKey: GroupLabelKey; pattern: RegExp }

const BUCKETS: Record<string, Bucket[]> = {
  'home:course-prospectus': [
    { id: 'intro', labelKey: 'intro', pattern: /^k\.courseInfo\.(kicker|titleLead|titleAccent|subtitle|pricePeriod)$/ },
    { id: 'features', labelKey: 'features', pattern: /^k\.courseInfo\.features/ },
    { id: 'cta', labelKey: 'callToAction', pattern: /^k\.courseInfo\.cta$/ },
  ],
  'home:group-schedules': [
    { id: 'header', labelKey: 'header', pattern: /^k\.schedules\.(kicker|titleLead|titleAccent|subtitle)$/ },
    { id: 'labels', labelKey: 'controls', pattern: /^k\.schedules\.labels\./ },
    { id: 'note', labelKey: 'details', pattern: /^k\.schedules\.note$/ },
  ],
  'home:why': [
    { id: 'intro', labelKey: 'intro', pattern: /^l\.home\.why(TitleLead|TitleAccent|Subtitle|Body)$/ },
    { id: 'panel', labelKey: 'panel', pattern: /^l\.home\.whyPanel/ },
  ],
  'home:journey': [
    { id: 'intro', labelKey: 'intro', pattern: /^l\.home\.process(Tag|Title|ListTitle|StepLabel)$/ },
    { id: 'main', labelKey: 'media', pattern: /^img\.journey\.main$/ },
  ],
  'home:programs': [
    { id: 'intro', labelKey: 'intro', pattern: /^l\.home\.servicesTitle$/ },
  ],
  'home:video-testimonials': [
    { id: 'header', labelKey: 'header', pattern: /^v\.header\./ },
  ],
  'testimonials:video': [
    { id: 'header', labelKey: 'header', pattern: /^v\.header\./ },
  ],
  'contact:direct': [
    { id: 'intro', labelKey: 'intro', pattern: /^q\.contact\.cta(Title|Intro|Note)$/ },
    { id: 'actions', labelKey: 'callToAction', pattern: /^q\.contact\.cta(Whatsapp|Call)$/ },
    { id: 'panel', labelKey: 'shared', pattern: /^q\.contact\.(panelKicker|panelCallLabel|panelVisitLabel|quickTitle|quickBody)$/ },
  ],
  'contact:faq': [
    { id: 'title', labelKey: 'header', pattern: /^p\.contact\.faqTitle$/ },
  ],
  'chrome:footer': [
    { id: 'legal', labelKey: 'legal', pattern: /^l\.footer\.(legal|rights|credit)/ },
    { id: 'links', labelKey: 'links', pattern: /^l\.footer\./ },
    { id: 'image', labelKey: 'media', pattern: /^img\.footer\./ },
  ],
}

function makeGroup(id: string, labelKey: GroupLabelKey, labelArgs: (string | number)[] | undefined, fields: CopyField[]): FieldGroup {
  return { id, labelKey, labelArgs, fields, count: fields.length }
}

function childrenFor(group: FieldGroup): FieldGroup[] | undefined {
  const fields = group.fields
  if (fields.length <= 10) return undefined

  if (group.id.startsWith('n:hero.')) {
    return partition(group, (field) => {
      const leaf = field.path.split('.').at(-1) ?? ''
      if (leaf === 'titleLead' || leaf === 'titleAccent' || leaf === 'body') return 'content'
      if (leaf === 'primary' || leaf === 'secondary') return 'buttons'
      return 'image'
    }, { content: 'content', buttons: 'buttons', image: 'image' })
  }

  if (group.id.startsWith('l:k.courseInfo.levels.')) {
    return partition(group, (field) => {
      const card = /cards\.(\w+)\./.exec(field.path)
      return card ? card[1] : 'overview'
    }, { overview: 'overview', certification: 'certification', duration: 'duration', schedule: 'schedule', pricing: 'pricing' })
  }

  if (group.id.startsWith('n:k.schedules.cohorts.')) {
    return partition(group, (field) => (/days\./.test(field.path) ? 'days' : 'details'), { days: 'days', details: 'details' })
  }

  // Generic fallback keeps every panel at ten fields or fewer.
  const chunks: FieldGroup[] = []
  for (let index = 0; index < fields.length; index += 10) {
    const part = fields.slice(index, index + 10)
    chunks.push(makeGroup(`${group.id}:part${index / 10 + 1}`, 'part', [index / 10 + 1], part))
  }
  return chunks
}

function partition(
  group: FieldGroup,
  keyFor: (field: CopyField) => string,
  labels: Record<string, GroupLabelKey>,
): FieldGroup[] {
  const buckets = new Map<string, CopyField[]>()
  for (const field of group.fields) {
    const key = keyFor(field)
    buckets.set(key, [...(buckets.get(key) ?? []), field])
  }
  return [...buckets.entries()].map(([key, fields]) =>
    makeGroup(`${group.id}:${key}`, labels[key] ?? 'details', undefined, fields))
}

export function groupFields(pageId: PageId, sectionId: string, fields: CopyField[]): FieldGroup[] {
  const buckets = new Map<string, FieldGroup>()

  // Technical fields are still editable, but never compete with the copy an
  // operator writes. One Advanced tab gathers them at the end of every section.
  const isAdvanced = (field: CopyField) =>
    field.role === 'aria'
    || field.role === 'ctaTarget'
    || /photoLabel$/.test(field.path)
    || /^hero\.\d+\.note$/.test(field.path)
  const technical = fields.filter(isAdvanced)

  const push = (id: string, labelKey: GroupLabelKey, labelArgs: (string | number)[] | undefined, field: CopyField) => {
    const group = buckets.get(id) ?? makeGroup(id, labelKey, labelArgs, [])
    group.fields.push(field)
    group.count = group.fields.length
    buckets.set(id, group)
  }

  for (const field of fields.filter((item) => !isAdvanced(item))) {
    const path = field.path

    if (pageId === 'home' && sectionId === 'hero' && path === 'c.home.kicker') {
      push('n:hero.0', 'slide', [1], field)
      continue
    }

    if (field.group) {
      const number = /(\d+)/.exec(field.group)?.[1]
      const index = number ? Number(number) : undefined
      push(`g:${field.group}`, 'photo', index ? [index] : undefined, field)
      continue
    }

    const videoAlias = /^img\.video\.(\d+)$/.exec(path)
    if (videoAlias) {
      push(`n:v.entries.${videoAlias[1]}`, 'story', [Number(videoAlias[1]) + 1], field)
      continue
    }

    const numeric = /^(.*?)\.(\d+)(?:\..*)?$/.exec(path)
    if (numeric) {
      const stem = numeric[1]
      const index = Number(numeric[2])
      const labelKey: GroupLabelKey = stem.includes('cohorts') ? 'cohort'
        : stem.includes('hero') ? 'slide'
        : stem.includes('items') ? (stem.includes('metrics') ? 'metric' : 'item')
        : stem.includes('differenceItems') ? 'item'
        : stem.includes('entries') ? 'story'
        : stem.includes('whyPanelItems') ? 'item'
        : stem.includes('steps') || stem.includes('methods') || stem.includes('supports') || stem.includes('values') ? 'step'
        : 'item'
      push(`n:${stem}.${index}`, labelKey, [index + 1], field)
      continue
    }

    const level = /^(.*)\.([A-Z]\d+)(?:\..*)?$/.exec(path)
    if (level) {
      push(`l:${level[1]}.${level[2]}`, 'overview', [level[2]], field)
      continue
    }

    const service = /service(\d)/.exec(path)
    if (service) {
      push(`b:service${service[1]}`, 'step', [Number(service[1])], field)
      continue
    }

    const faq = /\.faq\.(\d+)\./.exec(path)
    if (faq) {
      push(`b:question${faq[1]}`, 'question', [Number(faq[1]) + 1], field)
      continue
    }

    const bucket = (BUCKETS[`${pageId}:${sectionId}`] ?? []).find((entry) => entry.pattern.test(path))
    if (bucket) {
      push(`b:${bucket.id}`, bucket.labelKey, undefined, field)
      continue
    }

    push('b:details', 'details', undefined, field)
  }

  const withChildren = (group: FieldGroup): FieldGroup => {
    const children = childrenFor(group)
    return children
      ? { ...group, fields: [], count: children.reduce((sum, child) => sum + child.count, 0), children }
      : group
  }
  const groups = [...buckets.values()].map(withChildren)
  if (technical.length > 0) groups.push(withChildren(makeGroup('b:advanced', 'advanced', undefined, technical)))

  // Small sections stay as one group; a single bucket uses the section vocabulary.
  if (groups.length === 1 && groups[0].fields.length <= 8) {
    return [{ ...groups[0], id: 'b:section', labelKey: 'details', labelArgs: undefined }]
  }
  return groups
}

export function leafFields(groups: FieldGroup[]): CopyField[] {
  return groups.flatMap((group) => group.children ? leafFields(group.children) : group.fields)
}

export function groupLabel(group: FieldGroup, labels: Record<GroupLabelKey, string>): string {
  const base = labels[group.labelKey]
  return group.labelArgs?.length ? `${base} ${group.labelArgs.join(' ')}` : base
}
