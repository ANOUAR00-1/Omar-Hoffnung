import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { useAdminSession } from '../../store/adminSession'
import { isDemoAdminEnabled } from '../../lib/adminEnv'
import { applyThemeSettings, useSiteSettings } from '../../store/siteSettings'

export function AdminLocaleShell() {
  const locale = useAdminLocaleValue()
  const location = useLocation()
  const themeSettings = useSiteSettings((state) => state.theme)
  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
    applyThemeSettings(themeSettings)
    // Deliberately does not touch oh-language: that key is the visitor site's.
    // The console keeps its own choice in oh-admin-language.
  }, [locale, themeSettings])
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
