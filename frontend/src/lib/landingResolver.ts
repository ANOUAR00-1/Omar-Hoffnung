import { useMemo } from 'react'
import { content, heroImages, type Locale } from '../data/content'
import { contactPageCopy } from '../data/contactPage'
import { landingCopy } from '../data/landingCopy'
import { heroSlides, type HeroBodyPart } from '../data/heroSlides'
import { landingImageDefaults } from '../data/landingImages'
import { courseInfoData, groupSchedulesData } from '../data/landingCourseDetails'
import { phase4Copy } from '../data/phase4'
import { studentStoriesHeaderData } from '../data/studentStories'
import { placeholderVideoTestimonials, videoTestimonialsHeader } from '../data/videoTestimonials'
import { isUsableImageLink } from './imageLink'
import { resolveLandingField, useLandingContent } from '../store/landingContent'

/**
 * Reads the landing copy with the console's overrides laid over the authored
 * modules.
 *
 * `l`, `c` and `p` are transparent views: reading a leaf returns the stored
 * override when the school edited that path, otherwise the value still in
 * `landingCopy.ts` / `content.ts` / `phase4.ts`. Call sites keep their normal
 * shape (`l.home.showcaseTitle`, `copy.courses.faq.map(...)`), so the editable
 * layer costs the pages nothing and a cleared field can never blank a section.
 */

type OverrideMap = Record<string, string>

function withOverrides<T>(base: T, overrides: OverrideMap, path: string): T {
  if (base === null || typeof base !== 'object') return base
  return new Proxy(base as object, {
    get(target, prop, receiver) {
      if (typeof prop === 'symbol') return Reflect.get(target, prop, receiver)
      const value = Reflect.get(target, prop, receiver)
      if (typeof value === 'string') return resolveLandingField(overrides, `${path}.${String(prop)}`, value)
      if (value !== null && typeof value === 'object') {
        return withOverrides(value, overrides, `${path}.${String(prop)}`)
      }
      return value
    },
  }) as T
}

export function useLandingCopy(locale: Locale) {
  const overrides = useLandingContent((state) => state.overrides[locale])

  return useMemo(() => {
    const roots = copyRoots(locale)
    return {
      l: withOverrides(roots.l, overrides, 'l'),
      c: withOverrides(roots.c, overrides, 'c'),
      p: withOverrides(roots.p, overrides, 'p'),
      k: withOverrides(roots.k, overrides, 'k'),
      s: withOverrides(roots.s, overrides, 's'),
      v: withOverrides(roots.v, overrides, 'v'),
      q: withOverrides(roots.q, overrides, 'q'),
    }
  }, [locale, overrides])
}

/**
 * The authored modules behind the override paths, grouped by namespace. New
 * pages read their copy through `useLandingCopy` rather than importing a data
 * module directly, so an operator edit reaches every page that shows it.
 */
export function copyRoots(locale: Locale) {
  return {
    l: landingCopy[locale],
    c: content[locale],
    p: phase4Copy[locale],
    k: { courseInfo: courseInfoData[locale], schedules: groupSchedulesData[locale] },
    s: { stories: studentStoriesHeaderData[locale] },
    v: { header: videoTestimonialsHeader[locale], entries: placeholderVideoTestimonials },
    q: { contact: contactPageCopy[locale] },
  }
}

export type ResolvedHeroSlide = {
  titleLead: string
  titleAccent: string
  body: HeroBodyPart[]
  primary: string
  primaryTo: string
  secondary: string
  secondaryTo: string
  note: string
  photoLabel: string
  imageAlt: string
  imageUrl: string
}

const heroRoutes: Record<string, string> = { '/courses': '/courses', '/contact': '/contact' }

export function useHeroSlides(locale: Locale): ResolvedHeroSlide[] {
  const overrides = useLandingContent((state) => state.overrides[locale])

  return useMemo(
    () =>
      heroSlides[locale].map((slide, index): ResolvedHeroSlide => {
        const at = (field: string) => resolveLandingField(overrides, `hero.${index}.${field}`, '')
        const authoredBody = slide.body.map((part) => part.text).join('')
        const body = at('body')
        const image = at('image')
        return {
          titleLead: at('titleLead') || slide.titleLead,
          titleAccent: at('titleAccent') || slide.titleAccent,
          // The authored highlight survives until the operator retypes the line;
          // a fresh sentence has no phrase to mark.
          body: body && body !== authoredBody ? [{ text: body }] : slide.body,
          primary: at('primary') || slide.primary,
          primaryTo: heroRoutes[at('primaryTo')] ?? slide.primaryTo,
          secondary: at('secondary') || slide.secondary,
          secondaryTo: heroRoutes[at('secondaryTo')] ?? slide.secondaryTo,
          note: at('note') || slide.note,
          photoLabel: at('photoLabel') || slide.photoLabel,
          imageAlt: at('imageAlt') || slide.imageAlt,
          imageUrl: image || heroImages[slide.image],
        }
      }),
    [locale, overrides],
  )
}

/** A resolver for every image slot a page renders, from one store subscription. */
export function useLandingImages(locale: Locale) {
  const overrides = useLandingContent((state) => state.overrides[locale])
  return useMemo(() => (path: string) => resolveLandingImage(overrides, path, locale), [overrides, locale])
}

/**
 * The photo a slot shows when nobody edited it. Hero backdrops are named by key
 * in `heroSlides`, so their default has to be read through `heroImages` — the
 * console shows a link, never the internal key.
 */
export function landingImageDefault(locale: Locale, path: string): string {
  const hero = /^hero\.(\d+)\.image$/.exec(path)
  if (hero) {
    const slide = heroSlides[locale][Number(hero[1])]
    return slide ? heroImages[slide.image] : ''
  }
  return landingImageDefaults[path] ?? ''
}

export function resolveLandingImage(overrides: OverrideMap, path: string, locale: Locale): string {
  const fallback = landingImageDefault(locale, path)
  const value = overrides[path]
  if (!value) return fallback
  return isUsableImageLink(value) ? value : fallback
}

/** The authored value a path falls back to, for the editor's reset affordance. */
export function landingFieldDefault(locale: Locale, path: string): string {
  if (path.startsWith('img.') || /^hero\.\d+\.image$/.test(path)) return landingImageDefault(locale, path)
  return readAuthored(locale, path)
}

/**
 * True when the path names a real authored slot — including one whose text is
 * intentionally empty. A typo reads as absent, which is how the registry test
 * tells "empty by design" from "this path edits nothing".
 */
export function landingPathExists(locale: Locale, path: string): boolean {
  if (path.startsWith('img.')) return path in landingImageDefaults
  if (path.startsWith('hero.')) {
    const [, index, key] = path.split('.')
    const slide = heroSlides[locale][Number(index)]
    if (!slide || !key) return false
    return key === 'body' || key in slide
  }
  const segments = path.split('.')
  const leaf = segments.pop()
  const roots: Record<string, unknown> = copyRoots(locale)
  let node: unknown = roots[segments[0]]
  for (const key of segments.slice(1)) {
    if (node === null || typeof node !== 'object') return false
    node = (node as Record<string, unknown>)[key]
  }
  return typeof node === 'object' && node !== null
    && typeof (node as Record<string, unknown>)[leaf as string] === 'string'
}

function readAuthored(locale: Locale, path: string): string {
  const [namespace, ...rest] = path.split('.')
  if (namespace === 'hero') {
    const slide = heroSlides[locale][Number(rest[0])]
    if (!slide) return ''
    if (rest[1] === 'body') return slide.body.map((part) => part.text).join('')
    const value = slide[rest[1] as keyof typeof slide]
    return typeof value === 'string' ? value : ''
  }
  const roots: Record<string, unknown> = copyRoots(locale)
  let node: unknown = roots[namespace]
  for (const key of rest) {
    if (node === null || typeof node !== 'object') return ''
    node = (node as Record<string, unknown>)[key]
  }
  return typeof node === 'string' ? node : ''
}
