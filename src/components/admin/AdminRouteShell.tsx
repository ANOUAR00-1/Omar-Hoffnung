import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { useAdminSession } from '../../store/adminSession'
import { isDemoAdminEnabled } from '../../lib/adminEnv'
import { sessionStatus } from '../../lib/contentClient'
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
  const { t } = useTranslation()
  const authenticated = useAdminSession((state) => state.authenticated)
  const mode = useAdminSession((state) => state.mode)
  const ready = useAdminSession((state) => state.ready)
  const adopt = useAdminSession((state) => state.adopt)
  const checked = useAdminSession((state) => state.checked)
  const location = useLocation()

  // The session cookie is the truth on a reload; the flag in memory is not.
  // One probe per mount, and the guard waits for it instead of bouncing a
  // signed-in operator back to the login screen.
  useEffect(() => {
    if (ready) return
    let cancelled = false
    void sessionStatus().then((status) => {
      if (cancelled) return
      if (status.state === 'online' && status.email) adopt(status.email)
      else checked()
    })
    return () => {
      cancelled = true
    }
  }, [ready, adopt, checked])

  if (!ready) return <main className="route-loading" role="status" aria-live="polite">{t('ui.loading')}</main>

  // Defense in depth: a demo flag forged into the store still cannot open
  // /admin in a build where the demo is switched off. Real sessions are judged
  // by the server, which is what answered for them.
  if (!authenticated || (mode === 'demo' && !isDemoAdminEnabled)) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
