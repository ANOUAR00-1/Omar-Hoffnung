import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAdminSession } from '../../store/adminSession'
import { isDemoAdminEnabled } from '../../lib/adminEnv'
import { applyThemeSettings, useSiteSettings } from '../../store/siteSettings'
import { usePreferences } from '../../store/preferences'

export function AdminLocaleShell() {
  const { i18n } = useTranslation()
  const location = useLocation()
  const theme = usePreferences((state) => state.theme)
  const themeSettings = useSiteSettings((state) => state.theme)
  useEffect(() => {
    const locale = i18n.language.split('-')[0]
    document.documentElement.lang = locale
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.dataset.theme = theme
    applyThemeSettings(themeSettings)
    localStorage.setItem('oh-language', locale)
  }, [i18n.language, theme, themeSettings])
  useEffect(() => {
    let robotsTag = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (!robotsTag) {
      robotsTag = document.createElement('meta')
      robotsTag.name = 'robots'
      document.head.appendChild(robotsTag)
    }
    robotsTag.content = 'noindex, nofollow'
    return () => robotsTag?.remove()
  }, [location.pathname])
  return <Outlet />
}

export function RequireAdmin() {
  const authenticated = useAdminSession((state) => state.authenticated)
  const location = useLocation()
  // Defense in depth: even a forged session flag can't enter /admin when the
  // demo build flag is off. Production needs real backend auth here.
  if (!isDemoAdminEnabled || !authenticated) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
