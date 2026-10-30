import { describe, expect, it } from 'vitest'
import { pageIds, pagesSchema, sectionId as sectionIdSchema } from '../backend/server/documents'
import { pageDefinitions, previewPath } from '../frontend/src/data/pageRegistry'
import { getAdminCopy } from '../frontend/src/data/adminCopy'

describe('page registry / server document parity', () => {
  it('lists exactly the registry page ids, chrome included', () => {
    expect([...pageIds].sort()).toEqual(pageDefinitions.map((page) => page.id).sort())
  })

  it('accepts every authored page id and rejects unknown ones', () => {
    for (const page of pageDefinitions) {
      expect(pagesSchema.safeParse({ [page.id]: { order: [], hidden: [] } }).success, page.id).toBe(true)
    }
    expect(pagesSchema.safeParse({ ghost: { order: [], hidden: [] } }).success).toBe(false)
  })

  it('accepts every authored section id and fits the document caps', () => {
    for (const page of pageDefinitions) {
      expect(page.sections.length, page.id).toBeLessThanOrEqual(40)
      for (const section of page.sections) {
        expect(sectionIdSchema.safeParse(section.id).success, `${page.id}.${section.id}`).toBe(true)
      }
    }
  })

  it('rejects malformed page layouts', () => {
    expect(pagesSchema.safeParse({ home: { order: [], hidden: [], extra: true } }).success).toBe(false)
    expect(pagesSchema.safeParse({ home: { order: ['Bad_Id'] } }).success).toBe(false)
    expect(pagesSchema.safeParse({ home: { order: Array(41).fill('hero'), hidden: [] } }).success).toBe(false)
  })

  it('labels every page, section and copy role in all three console languages', () => {
    const roles = new Set(pageDefinitions.flatMap((page) => page.sections.flatMap((section) => section.fields.map((field) => field.role))))
    for (const locale of ['fr', 'en', 'ar'] as const) {
      const copy = getAdminCopy(locale)
      for (const page of pageDefinitions) {
        expect(copy.pages.names[page.id], `${locale} ${page.id}`).toBeTruthy()
        for (const section of page.sections) {
          expect(copy.pages.sections[section.id], `${locale} ${page.id}.${section.id}`).toBeTruthy()
        }
      }
      for (const role of roles) {
        expect(copy.landing.roles[role], `${locale} role ${role}`).toBeTruthy()
      }
    }
  })

  it('keeps the same page label keys in all three console languages', () => {
    const keySets = (['fr', 'en', 'ar'] as const).map((locale) => Object.keys(getAdminCopy(locale).pages).sort())
    expect(keySets[1]).toEqual(keySets[0])
    expect(keySets[2]).toEqual(keySets[0])
  })

  it('only offers a preview path for directly openable pages', () => {
    expect(previewPath(pageDefinitions.find((page) => page.id === 'home')!)).toBe('/')
    expect(previewPath(pageDefinitions.find((page) => page.id === 'chrome')!)).toBeNull()
    expect(previewPath(pageDefinitions.find((page) => page.id === 'notFound')!)).toBeNull()
    expect(previewPath(pageDefinitions.find((page) => page.id === 'blogPost')!)).toBeNull()
  })
})
