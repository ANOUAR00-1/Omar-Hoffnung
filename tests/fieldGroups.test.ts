import { describe, expect, it } from 'vitest'
import { groupFields, leafFields, GROUP_LABEL_KEYS } from '../frontend/src/lib/fieldGroups'
import { pageDefinitions } from '../frontend/src/data/pageRegistry'
import { getAdminCopy } from '../frontend/src/data/adminCopy'

function leaves(groups: ReturnType<typeof groupFields>): string[] {
  return groups.flatMap((group) => group.children ? leaves(group.children) : group.fields.map((field) => field.path))
}

describe('field groups', () => {
  it('partitions every page section exactly once', () => {
    for (const page of pageDefinitions) {
      for (const section of page.sections) {
        const original = section.fields.map((field) => field.path)
        const grouped = leaves(groupFields(page.id, section.id, section.fields))
        expect(grouped.length, `${page.id}.${section.id}`).toBe(original.length)
        expect(new Set(grouped).size, `${page.id}.${section.id} duplicates`).toBe(grouped.length)
        expect(new Set(grouped), `${page.id}.${section.id} missing fields`).toEqual(new Set(original))
      }
    }
  })

  it('computes groups independently for sections that share paths', () => {
    const contact = groupFields('contact', 'direct', pageDefinitions.find((p) => p.id === 'contact')!.sections.find((s) => s.id === 'direct')!.fields)
    const chrome = groupFields('chrome', 'drawer', pageDefinitions.find((p) => p.id === 'chrome')!.sections.find((s) => s.id === 'drawer')!.fields)
    const shared = leaves(contact).find((path) => leaves(chrome).includes(path))
    expect(shared).toBeDefined()
    const contactGroup = contact.find((group) => leaves([group]).includes(shared!))
    const chromeGroup = chrome.find((group) => leaves([group]).includes(shared!))
    expect(contactGroup).toBeDefined()
    expect(chromeGroup).toBeDefined()
    expect(contactGroup).not.toBe(chromeGroup)
  })

  it('groups the worst sections into panels of at most ten fields', () => {
    for (const [pageId, sectionId] of [
      ['home', 'hero'], ['home', 'course-prospectus'], ['home', 'group-schedules'],
      ['home', 'metrics'], ['home', 'showcase'], ['home', 'why'], ['home', 'video-testimonials'],
      ['contact', 'direct'], ['contact', 'faq'], ['chrome', 'footer'],
    ] as const) {
      const page = pageDefinitions.find((item) => item.id === pageId)!
      const section = page.sections.find((item) => item.id === sectionId)!
      for (const group of groupFields(pageId, sectionId, section.fields)) {
        for (const panel of group.children ?? [group]) {
          expect(panel.count, `${pageId}.${sectionId}.${panel.id}`).toBeLessThanOrEqual(10)
        }
      }
    }
  })

  it('aliases video thumbnails into their matching story group', () => {
    const section = pageDefinitions.find((p) => p.id === 'home')!.sections.find((s) => s.id === 'video-testimonials')!
    const groups = groupFields('home', 'video-testimonials', section.fields)
    const first = groups.find((group) => group.id === 'n:v.entries.0')
    expect(first).toBeDefined()
    expect(first!.fields.some((field) => field.path === 'img.video.0')).toBe(true)
    expect(first!.fields.some((field) => field.path === 'v.entries.0.name')).toBe(true)
  })

  it('moves technical fields to a final Advanced tab in every section', () => {
    for (const page of pageDefinitions) {
      for (const section of page.sections) {
        const groups = groupFields(page.id, section.id, section.fields)
        const advancedIndex = groups.findIndex((group) => group.labelKey === 'advanced')
        if (advancedIndex >= 0) expect(advancedIndex, `${page.id}.${section.id}`).toBe(groups.length - 1)
      }
    }
  })

  it('keeps hero slides focused on content, buttons and image', () => {
    const section = pageDefinitions.find((p) => p.id === 'home')!.sections.find((s) => s.id === 'hero')!
    const groups = groupFields('home', 'hero', section.fields)
    const advanced = groups.at(-1)!
    expect(advanced.labelKey).toBe('advanced')
    expect(leafFields([advanced]).map((field) => field.path)).toEqual(expect.arrayContaining([
      'l.home.prevSlide', 'l.home.nextSlide', 'hero.0.primaryTo', 'hero.0.note', 'hero.0.photoLabel',
    ]))
    for (let slide = 0; slide < 3; slide++) {
      const group = groups.find((item) => item.id === `n:hero.${slide}`)
      expect(group, `slide ${slide}`).toBeDefined()
      expect(group!.count).toBe(slide === 0 ? 8 : 7)
      expect(group!.children).toBeUndefined()
    }
  })

  it('has a translated label for every generic group key', () => {
    for (const locale of ['fr', 'en', 'ar'] as const) {
      const labels = getAdminCopy(locale).pages.groupLabels
      for (const key of GROUP_LABEL_KEYS) expect(labels[key], `${locale} ${key}`).toBeTruthy()
      for (const key of ['prevGroup', 'nextGroup', 'groupsAria', 'groupNavAria'] as const) {
        expect(labels[key], `${locale} ${key}`).toBeTruthy()
      }
    }
  })
})
