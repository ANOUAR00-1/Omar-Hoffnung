import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getContent, instagramUrl as defaultInstagramUrl, type Locale } from '../data/content'
import { safeHttpsUrl, safeTelephoneHref } from '../lib/urlSafety'

export type ThemeSettings = { primary: string; accent: string; radius: number }
export type GeneralSettings = {
  siteName: string
  city: string
  phoneDisplay: string
  phoneHref: string
  address: Record<Locale, string>
  mapsQuery: string
  instagramUrl: string
  instagramHandle: string
  contactEmail: string
}
export type SeoRouteKey = '/' | '/about' | '/courses' | '/stories' | '/team' | '/testimonials' | '/blog' | '/contact'
export type SeoSettings = { defaultTitle: string; defaultDescription: string; keywords: string } & Record<
  SeoRouteKey,
  { title: string; description: string }
>
export type EmailSettings = { smtpHost: string; smtpPort: string; smtpUser: string; fromEmail: string; replyTo: string }

type SiteSettingsState = {
  general: GeneralSettings
  theme: ThemeSettings
  enabledLocales: Locale[]
  defaultLocale: Locale
  seo: SeoSettings
  email: EmailSettings
  updateGeneral: (patch: Partial<GeneralSettings>) => void
  updateTheme: (patch: Partial<ThemeSettings>) => void
  updateLocales: (enabled: Locale[], fallback: Locale) => void
  updateSeoRoute: (route: SeoRouteKey, patch: { title: string; description: string }) => void
  updateSeoDefaults: (patch: { defaultTitle: string; defaultDescription: string; keywords: string }) => void
  updateEmail: (patch: Partial<EmailSettings>) => void
  applyRemote: (settings: unknown) => void
  resetAll: () => void
}

const defaultAddress: Record<Locale, string> = {
  fr: getContent('fr').contact.address,
  en: getContent('en').contact.address,
  ar: getContent('ar').contact.address,
}

const initialGeneral: GeneralSettings = {
  siteName: 'Omars Hoffnung',
  city: 'Agadir',
  phoneDisplay: '22 09 87 15 06',
  phoneHref: 'tel:+2122209871506',
  address: { ...defaultAddress },
  mapsQuery: 'https://maps.google.com/?q=Rue+Iligh+20+Cite+Salam+Agadir',
  instagramUrl: defaultInstagramUrl,
  instagramHandle: '@omars_hoffnung_schule',
  // Kept intentionally empty: the public site shows an email row only once
  // the school sets a real address, instead of displaying a placeholder.
  contactEmail: '',
}

function createInitialGeneral(): GeneralSettings {
  return { ...initialGeneral, address: { ...initialGeneral.address } }
}

const initialTheme: ThemeSettings = { primary: '', accent: '', radius: 0 }

const initialSeo: SeoSettings = {
  defaultTitle: 'Omars Hoffnung',
  defaultDescription: '',
  keywords: '',
  '/': { title: '', description: '' },
  '/about': { title: '', description: '' },
  '/courses': { title: '', description: '' },
  '/stories': { title: '', description: '' },
  '/team': { title: '', description: '' },
  '/testimonials': { title: '', description: '' },
  '/blog': { title: '', description: '' },
  '/contact': { title: '', description: '' },
}

const initialEmail: EmailSettings = { smtpHost: '', smtpPort: '587', smtpUser: '', fromEmail: '', replyTo: '' }

function sanitizeLocales(value: unknown): Locale[] {
  const allowed: Locale[] = ['fr', 'en', 'ar']
  const list = Array.isArray(value) ? value.filter((item): item is Locale => allowed.includes(item as Locale)) : []
  return list.length ? [...new Set(list)] : ['fr', 'en', 'ar']
}

function sanitizeAddress(value: unknown): Record<Locale, string> {
  if (typeof value === 'string' && value.trim()) {
    // v1 stored a single (French) address string — keep it for FR, restore locale defaults for the rest.
    return { fr: value, en: defaultAddress.en, ar: defaultAddress.ar }
  }
  if (typeof value === 'object' && value !== null) {
    const entry = value as Record<string, unknown>
    const pick = (key: Locale) =>
      typeof entry[key] === 'string' && (entry[key] as string).trim() ? (entry[key] as string) : defaultAddress[key]
    return { fr: pick('fr'), en: pick('en'), ar: pick('ar') }
  }
  return { ...defaultAddress }
}

function sanitizeGeneral(value: unknown): GeneralSettings {
  const stored = (typeof value === 'object' && value !== null ? value : {}) as Partial<GeneralSettings>
  const general = { ...initialGeneral, ...stored, address: sanitizeAddress(stored.address) }
  // A `.demo` address is a shipped placeholder, never a real inbox: treat it
  // as unset so it can't surface on public pages.
  const contactEmail = typeof general.contactEmail === 'string' && /\.demo$/i.test(general.contactEmail.trim())
    ? ''
    : general.contactEmail
  return {
    ...general,
    contactEmail,
    phoneHref: safeTelephoneHref(general.phoneHref, initialGeneral.phoneHref),
    mapsQuery: safeHttpsUrl(general.mapsQuery, initialGeneral.mapsQuery),
    instagramUrl: safeHttpsUrl(general.instagramUrl, initialGeneral.instagramUrl),
  }
}

function sanitizeSettings(persisted: unknown) {
  const state = (typeof persisted === 'object' && persisted !== null ? persisted : {}) as Partial<
    Pick<SiteSettingsState, 'general' | 'theme' | 'enabledLocales' | 'defaultLocale' | 'seo' | 'email'>
  >
  const enabled = sanitizeLocales(state.enabledLocales)
  const fallback: Locale = enabled.includes(state.defaultLocale as Locale) ? (state.defaultLocale as Locale) : enabled[0]
  const nonEmpty = (value: unknown, fallbackValue: string) =>
    typeof value === 'string' && value.trim() ? value : fallbackValue
  return {
    general: sanitizeGeneral(state.general),
    theme: {
      primary: typeof state.theme?.primary === 'string' ? state.theme.primary : '',
      accent: typeof state.theme?.accent === 'string' ? state.theme.accent : '',
      radius: typeof state.theme?.radius === 'number' && state.theme.radius >= 0 ? state.theme.radius : 0,
    },
    enabledLocales: enabled,
    defaultLocale: fallback,
    seo: {
      ...initialSeo,
      ...(typeof state.seo === 'object' && state.seo !== null ? state.seo : {}),
      defaultTitle: nonEmpty(state.seo?.defaultTitle, initialSeo.defaultTitle),
      defaultDescription: typeof state.seo?.defaultDescription === 'string' ? state.seo.defaultDescription : '',
      keywords: typeof state.seo?.keywords === 'string' ? state.seo.keywords : '',
    },
    email: { ...initialEmail, ...(typeof state.email === 'object' && state.email !== null ? state.email : {}) },
  }
}

export const useSiteSettings = create<SiteSettingsState>()(
  persist(
    (set) => ({
      general: createInitialGeneral(),
      theme: initialTheme,
      enabledLocales: ['fr', 'en', 'ar'],
      defaultLocale: 'fr',
      seo: initialSeo,
      email: initialEmail,
      updateGeneral: (patch) => set((state) => ({ general: sanitizeGeneral({ ...state.general, ...patch }) })),
      updateTheme: (patch) => set((state) => ({ theme: { ...state.theme, ...patch } })),
      updateLocales: (enabled, fallback) =>
        set({ enabledLocales: enabled.length ? [...new Set(enabled)] : ['fr'], defaultLocale: fallback }),
      updateSeoRoute: (route, patch) => set((state) => ({ seo: { ...state.seo, [route]: patch } })),
      updateSeoDefaults: (patch) => set((state) => ({ seo: { ...state.seo, ...patch } })),
      updateEmail: (patch) => set((state) => ({ email: { ...state.email, ...patch } })),
      // The same sanitizer that guards a hand-edited localStorage payload
      // guards a server response, so neither can arrive half-shaped.
      applyRemote: (settings) => set(sanitizeSettings(settings)),
      resetAll: () =>
        set({
          general: createInitialGeneral(),
          theme: initialTheme,
          enabledLocales: ['fr', 'en', 'ar'],
          defaultLocale: 'fr',
          seo: initialSeo,
          email: initialEmail,
        }),
    }),
    {
      name: 'oh-site-settings',
      version: 4,
      // Migrate handles version bumps; merge re-runs the same sanitizer for any
      // stored payload, so a partial one can't reach the layout with a missing
      // address/phone field. With nothing stored, the defaults are kept as-is.
      migrate: (persisted) => sanitizeSettings(persisted),
      merge: (persisted, current) => (typeof persisted === 'object' && persisted !== null
        ? { ...current, ...sanitizeSettings(persisted) }
        : current),
    },
  ),
)

// Single source of truth for the Instagram link used across public pages.
// Falls back to the static content constant when the setting is blank.
export function useInstagramUrl(): string {
  return useSiteSettings((state) => state.general.instagramUrl || defaultInstagramUrl)
}

// Theme overrides are applied as inline CSS variables so they win over the
// stylesheet tokens without touching globals.css. Empty values clear the
// override and restore the design-system defaults.
export function applyThemeSettings(theme: ThemeSettings): void {
  const root = document.documentElement
  const setOrClear = (property: string, value: string) => {
    if (value) root.style.setProperty(property, value)
    else root.style.removeProperty(property)
  }
  setOrClear('--color-primary', theme.primary)
  if (theme.primary) root.style.setProperty('--color-primary-strong', `color-mix(in oklch, ${theme.primary} 72%, black)`)
  else root.style.removeProperty('--color-primary-strong')
  setOrClear('--color-accent', theme.accent)
  if (theme.radius > 0) {
    root.style.setProperty('--radius-card', `${theme.radius}px`)
    root.style.setProperty('--radius-button', `${Math.max(4, Math.round(theme.radius / 2))}px`)
  } else {
    root.style.removeProperty('--radius-card')
    root.style.removeProperty('--radius-button')
  }
}
