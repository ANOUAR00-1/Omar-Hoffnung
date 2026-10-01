import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Locale } from '../data/content'

const supported: Locale[] = ['fr', 'en', 'ar']

/**
 * The console's own language, independent of the visitor site's.
 *
 * Both used to read one i18n instance and one `oh-language` key, so choosing
 * English in the admin also flipped the public pages on the same device. The
 * console keeps its own key; the first run inherits the site language so
 * nothing changes underneath anyone mid-work.
 */
function initialLocale(): Locale {
  try {
    const stored = (localStorage.getItem('oh-language') ?? '').split('-')[0] as Locale
    if (supported.includes(stored)) return stored
  } catch {
    // No storage available: fall through to French.
  }
  return 'fr'
}

type AdminLocaleState = {
  locale: Locale
  setLocale: (locale: Locale) => void
}

/**
 * A stored locale is data, not a promise: an edited or stale payload must never
 * put an unsupported code into documentElement.lang or into a copy lookup.
 */
function sanitizeAdminLocale(persisted: unknown): { locale: Locale } {
  const state = (typeof persisted === 'object' && persisted !== null ? persisted : {}) as Partial<AdminLocaleState>
  return { locale: supported.includes(state.locale as Locale) ? state.locale as Locale : initialLocale() }
}

export const useAdminLocale = create<AdminLocaleState>()(persist(
  (set) => ({
    locale: initialLocale(),
    setLocale: (locale) => set({ locale }),
  }),
  {
    name: 'oh-admin-language',
    version: 1,
    // Migrate handles version bumps; merge re-runs the same sanitizer for any
    // stored payload, so a hand-edited or future-shaped one can't reach the
    // layout with a locale the console has no copy for.
    migrate: (persisted) => sanitizeAdminLocale(persisted),
    merge: (persisted, current) => (typeof persisted === 'object' && persisted !== null
      ? { ...current, ...sanitizeAdminLocale(persisted) }
      : current),
  },
))

/** The console locale, narrowed and stable for `Intl` and copy lookups. */
export function useAdminLocaleValue(): Locale {
  return useAdminLocale((state) => state.locale)
}
