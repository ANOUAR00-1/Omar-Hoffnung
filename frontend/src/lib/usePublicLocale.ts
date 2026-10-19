import { useTranslation } from 'react-i18next'
import type { Locale } from '../data/content'

/**
 * The public site's active locale. Nine pages used to cast the raw i18n string
 * inline; keeping the check in one place means an unsupported language falls
 * back to French instead of handing an unknown key to the copy modules.
 */
export function usePublicLocale(): Locale {
  const { i18n } = useTranslation()
  const base = i18n.language.split('-')[0]
  return base === 'en' || base === 'ar' ? base : 'fr'
}
