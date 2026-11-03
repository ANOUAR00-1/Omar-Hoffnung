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

export const useAdminLocale = create<AdminLocaleState>()(persist(
  (set) => ({
    locale: initialLocale(),
    setLocale: (locale) => set({ locale }),
  }),
  {
    name: 'oh-admin-language',
    version: 1,
    migrate: (persisted) => {
      const state = (persisted ?? {}) as Partial<AdminLocaleState>
      return { locale: supported.includes(state.locale as Locale) ? state.locale as Locale : initialLocale(), setLocale: () => {} }
    },
  },
))

/** The console locale, narrowed and stable for `Intl` and copy lookups. */
export function useAdminLocaleValue(): Locale {
  return useAdminLocale((state) => state.locale)
}
