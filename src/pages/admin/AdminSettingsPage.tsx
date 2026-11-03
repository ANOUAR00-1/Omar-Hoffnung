import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { getAdminCopy } from '../../data/adminCopy'
import { useAdminLocale, useAdminLocaleValue } from '../../store/adminLocale'
import { type Locale } from '../../data/content'
import { useSiteSettings, type EmailSettings, type GeneralSettings, type SeoRouteKey } from '../../store/siteSettings'
import { demoAdminCredentials } from '../../store/adminSession'
import { publishLocal, pullServer, sessionStatus, type PublishOutcome } from '../../lib/contentClient'
import { Modal } from '../../components/ui'
import { AdminPageHeader } from '../../components/admin/AdminPrimitives'

type SettingsTab = 'general' | 'seo' | 'theme' | 'languages' | 'publish' | 'users' | 'email'

type ServerState = 'unknown' | 'online' | 'signed-out' | 'offline'

const seoRoutes: { key: SeoRouteKey; navKey: string }[] = [
  { key: '/', navKey: 'nav.home' },
  { key: '/about', navKey: 'nav.about' },
  { key: '/courses', navKey: 'nav.courses' },
  { key: '/stories', navKey: 'nav.stories' },
  { key: '/team', navKey: 'nav.team' },
  { key: '/testimonials', navKey: 'nav.testimonials' },
  { key: '/blog', navKey: 'nav.blog' },
  { key: '/contact', navKey: 'nav.contact' },
]

const adminLocales: Locale[] = ['fr', 'en', 'ar']

// Each language is written in its own script, so an operator who cannot read
// the current console language can still leave it.
const consoleLocales: { code: Locale; name: string }[] = [
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'العربية' },
]

const isValidCssColor = (value: string) => value.trim() === '' || (typeof CSS !== 'undefined' && CSS.supports('color', value.trim()))

export function AdminSettingsPage() {
  const { t } = useTranslation()
  const locale = useAdminLocaleValue()
  const setConsoleLocale = useAdminLocale((state) => state.setLocale)
  const copy = getAdminCopy(locale)
  const settings = copy.siteSettings
  const [tab, setTab] = useState<SettingsTab>('general')
  const [saved, setSaved] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [server, setServer] = useState<ServerState>('unknown')
  const [serverEmail, setServerEmail] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [outcome, setOutcome] = useState('')

  const checkServer = async () => {
    setBusy(true)
    const status = await sessionStatus()
    setServer(status.state === 'online' ? 'online' : status.state)
    setServerEmail(status.email)
    setBusy(false)
  }

  // Opening the tab is the moment an operator wants the truth about the
  // connection, so the probe runs on entry rather than behind a button only.
  useEffect(() => {
    if (tab === 'publish') void checkServer()
  }, [tab])

  const runPublish = async (action: 'publish' | 'pull') => {
    setBusy(true)
    setOutcome(settings.publish.busy)
    const result: PublishOutcome = action === 'publish' ? await publishLocal() : await pullServer()
    setOutcome(
      result.ok
        ? action === 'publish'
          ? settings.publish.published
          : settings.publish.pulled
        : result.reason === 'conflict'
          ? settings.publish.conflict
          : result.reason === 'rejected'
            ? settings.publish.rejected
            : result.reason === 'unauthorized'
              ? settings.publish.unauthorized
              : settings.publish.offline,
    )
    setBusy(false)
  }

  const general = useSiteSettings((state) => state.general)
  const theme = useSiteSettings((state) => state.theme)
  const enabledLocales = useSiteSettings((state) => state.enabledLocales)
  const defaultLocale = useSiteSettings((state) => state.defaultLocale)
  const seo = useSiteSettings((state) => state.seo)
  const email = useSiteSettings((state) => state.email)
  const updateGeneral = useSiteSettings((state) => state.updateGeneral)
  const updateTheme = useSiteSettings((state) => state.updateTheme)
  const updateLocales = useSiteSettings((state) => state.updateLocales)
  const updateSeoRoute = useSiteSettings((state) => state.updateSeoRoute)
  const updateSeoDefaults = useSiteSettings((state) => state.updateSeoDefaults)
  const updateEmail = useSiteSettings((state) => state.updateEmail)
  const resetAll = useSiteSettings((state) => state.resetAll)

  const [generalDraft, setGeneralDraft] = useState<GeneralSettings>(general)
  const [themeText, setThemeText] = useState({ primary: theme.primary, accent: theme.accent })
  const [seoDraft, setSeoDraft] = useState({
    defaultTitle: seo.defaultTitle,
    defaultDescription: seo.defaultDescription,
    keywords: seo.keywords,
    routes: Object.fromEntries(seoRoutes.map(({ key }) => [key, { ...seo[key] }])) as Record<
      SeoRouteKey,
      { title: string; description: string }
    >,
  })
  const [emailDraft, setEmailDraft] = useState<EmailSettings>(email)

  const savedTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(savedTimer.current), [])

  const flashSaved = () => {
    setSaved(settings.saved)
    window.clearTimeout(savedTimer.current)
    savedTimer.current = window.setTimeout(() => setSaved(''), 2400)
  }

  const submitGeneral = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateGeneral(generalDraft)
    flashSaved()
  }
  const submitSeo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateSeoDefaults({
      defaultTitle: seoDraft.defaultTitle,
      defaultDescription: seoDraft.defaultDescription,
      keywords: seoDraft.keywords,
    })
    seoRoutes.forEach(({ key }) => updateSeoRoute(key, seoDraft.routes[key]))
    flashSaved()
  }
  const submitEmail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateEmail(emailDraft)
    flashSaved()
  }

  const toggleLocale = (item: Locale) => {
    const next = enabledLocales.includes(item) ? enabledLocales.filter((entry) => entry !== item) : [...enabledLocales, item]
    if (!next.length) return
    updateLocales(next, next.includes(defaultLocale) ? defaultLocale : next[0])
  }

  const tabs: { key: SettingsTab; label: string }[] = [
    { key: 'general', label: settings.tabs.general },
    { key: 'seo', label: settings.tabs.seo },
    { key: 'theme', label: settings.tabs.theme },
    { key: 'languages', label: settings.tabs.languages },
    { key: 'publish', label: settings.tabs.publish },
    { key: 'users', label: settings.tabs.users },
    { key: 'email', label: settings.tabs.email },
  ]

  return (
    <main className="admin-page">
      <AdminPageHeader
        title={copy.settings}
        description={settings.intro}
        actions={
          <button type="button" className="button button-outline" onClick={() => setConfirmReset(true)}>
            {settings.reset}
          </button>
        }
      />
      <p className="admin-notice">{copy.settingsNotice}</p>
      <div className="admin-language-tabs settings-tabs" role="group" aria-label={copy.settings}>
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            className={tab === key ? 'is-active' : ''}
            onClick={() => {
              setTab(key)
              setSaved('')
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {saved && (
        <p className="form-success" role="status" aria-live="polite">
          {saved}
        </p>
      )}

      {tab === 'general' && (
        <section className="admin-panel" aria-label={settings.tabs.general}>
          <form onSubmit={submitGeneral}>
            <div className="admin-form-grid">
              <div className="admin-form-field">
                <label htmlFor="settings-site-name">{settings.general.siteName}</label>
                <input
                  id="settings-site-name"
                  value={generalDraft.siteName}
                  onChange={(event) => setGeneralDraft({ ...generalDraft, siteName: event.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="settings-city">{settings.general.city}</label>
                <input
                  id="settings-city"
                  value={generalDraft.city}
                  onChange={(event) => setGeneralDraft({ ...generalDraft, city: event.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="settings-phone">{settings.general.phoneDisplay}</label>
                <input
                  id="settings-phone"
                  value={generalDraft.phoneDisplay}
                  onChange={(event) => setGeneralDraft({ ...generalDraft, phoneDisplay: event.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="settings-phone-href">{settings.general.phoneHref}</label>
                <input
                  id="settings-phone-href"
                  value={generalDraft.phoneHref}
                  onChange={(event) => setGeneralDraft({ ...generalDraft, phoneHref: event.target.value })}
                />
              </div>
              {adminLocales.map((item) => (
                <div className="admin-form-field is-full" key={`address-${item}`}>
                  <label htmlFor={`settings-address-${item}`}>
                    {settings.general.address} · {item.toUpperCase()}
                  </label>
                  <input
                    id={`settings-address-${item}`}
                    value={generalDraft.address[item]}
                    onChange={(event) =>
                      setGeneralDraft({ ...generalDraft, address: { ...generalDraft.address, [item]: event.target.value } })
                    }
                  />
                </div>
              ))}
              <div className="admin-form-field is-full">
                <label htmlFor="settings-maps">{settings.general.mapsQuery}</label>
                <input
                  id="settings-maps"
                  type="url"
                  value={generalDraft.mapsQuery}
                  onChange={(event) => setGeneralDraft({ ...generalDraft, mapsQuery: event.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="settings-instagram">{settings.general.instagramUrl}</label>
                <input
                  id="settings-instagram"
                  type="url"
                  value={generalDraft.instagramUrl}
                  onChange={(event) => setGeneralDraft({ ...generalDraft, instagramUrl: event.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="settings-handle">{settings.general.instagramHandle}</label>
                <input
                  id="settings-handle"
                  value={generalDraft.instagramHandle}
                  onChange={(event) => setGeneralDraft({ ...generalDraft, instagramHandle: event.target.value })}
                />
              </div>
              <div className="admin-form-field is-full">
                <label htmlFor="settings-contact-email">{settings.general.contactEmail}</label>
                <input
                  id="settings-contact-email"
                  type="email"
                  value={generalDraft.contactEmail}
                  onChange={(event) => setGeneralDraft({ ...generalDraft, contactEmail: event.target.value })}
                />
              </div>
            </div>
            <div className="admin-form-footer">
              <button type="submit" className="button button-primary">
                {settings.save}
              </button>
            </div>
          </form>
        </section>
      )}

      {tab === 'seo' && (
        <section className="admin-panel" aria-label={settings.tabs.seo}>
          <form onSubmit={submitSeo}>
            <div className="admin-form-grid">
              <div className="admin-form-field">
                <label htmlFor="seo-default-title">{settings.seo.defaultTitle}</label>
                <input
                  id="seo-default-title"
                  value={seoDraft.defaultTitle}
                  onChange={(event) => setSeoDraft({ ...seoDraft, defaultTitle: event.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="seo-keywords">{settings.seo.keywords}</label>
                <input
                  id="seo-keywords"
                  value={seoDraft.keywords}
                  onChange={(event) => setSeoDraft({ ...seoDraft, keywords: event.target.value })}
                />
              </div>
              <div className="admin-form-field is-full">
                <label htmlFor="seo-default-description">{settings.seo.defaultDescription}</label>
                <textarea
                  id="seo-default-description"
                  rows={2}
                  value={seoDraft.defaultDescription}
                  onChange={(event) => setSeoDraft({ ...seoDraft, defaultDescription: event.target.value })}
                />
              </div>
              {seoRoutes.map(({ key, navKey }) => (
                <div className="admin-form-field is-full seo-route-row" key={key}>
                  <h3>{t(navKey, { lng: locale })}</h3>
                  <label htmlFor={`seo-title-${key}`}>{settings.seo.routeTitle}</label>
                  <input
                    id={`seo-title-${key}`}
                    value={seoDraft.routes[key].title}
                    placeholder={settings.seo.defaultTitle}
                    onChange={(event) =>
                      setSeoDraft({ ...seoDraft, routes: { ...seoDraft.routes, [key]: { ...seoDraft.routes[key], title: event.target.value } } })
                    }
                  />
                  <label htmlFor={`seo-description-${key}`}>{settings.seo.routeDescription}</label>
                  <textarea
                    id={`seo-description-${key}`}
                    rows={2}
                    value={seoDraft.routes[key].description}
                    placeholder={settings.seo.defaultDescription}
                    onChange={(event) =>
                      setSeoDraft({
                        ...seoDraft,
                        routes: { ...seoDraft.routes, [key]: { ...seoDraft.routes[key], description: event.target.value } },
                      })
                    }
                  />
                </div>
              ))}
            </div>
            <p className="admin-notice">{settings.seo.articlesNote}</p>
            <div className="admin-form-footer">
              <button type="submit" className="button button-primary">
                {settings.save}
              </button>
            </div>
          </form>
        </section>
      )}

      {tab === 'theme' && (
        <section className="admin-panel" aria-label={settings.tabs.theme}>
          <div className="admin-form-grid">
            <div className="admin-form-field">
              <label htmlFor="theme-primary">{settings.theme.primary}</label>
              <div className="theme-color-row">
                <input
                  id="theme-primary"
                  type="color"
                  value={theme.primary || '#8a6508'}
                  onChange={(event) => {
                    setThemeText({ ...themeText, primary: event.target.value })
                    updateTheme({ primary: event.target.value })
                  }}
                />
                <input
                  type="text"
                  aria-label={settings.theme.primary}
                  aria-invalid={!isValidCssColor(themeText.primary)}
                  value={themeText.primary}
                  placeholder="#8a6508"
                  onChange={(event) => {
                    const value = event.target.value
                    setThemeText({ ...themeText, primary: value })
                    if (isValidCssColor(value)) updateTheme({ primary: value.trim() })
                  }}
                />
              </div>
              {!isValidCssColor(themeText.primary) && (
                <span className="field-error" role="alert">
                  {settings.theme.invalidColor}
                </span>
              )}
            </div>
            <div className="admin-form-field">
              <label htmlFor="theme-accent">{settings.theme.accent}</label>
              <div className="theme-color-row">
                <input
                  id="theme-accent"
                  type="color"
                  value={theme.accent || '#a8801c'}
                  onChange={(event) => {
                    setThemeText({ ...themeText, accent: event.target.value })
                    updateTheme({ accent: event.target.value })
                  }}
                />
                <input
                  type="text"
                  aria-label={settings.theme.accent}
                  aria-invalid={!isValidCssColor(themeText.accent)}
                  value={themeText.accent}
                  placeholder="#a8801c"
                  onChange={(event) => {
                    const value = event.target.value
                    setThemeText({ ...themeText, accent: value })
                    if (isValidCssColor(value)) updateTheme({ accent: value.trim() })
                  }}
                />
              </div>
              {!isValidCssColor(themeText.accent) && (
                <span className="field-error" role="alert">
                  {settings.theme.invalidColor}
                </span>
              )}
            </div>
            <div className="admin-form-field">
              <label htmlFor="theme-radius">{settings.theme.radius}</label>
              <input
                id="theme-radius"
                type="number"
                min="0"
                max="32"
                value={theme.radius || ''}
                placeholder="14"
                onChange={(event) => updateTheme({ radius: Math.min(32, Math.max(0, Number(event.target.value) || 0)) })}
              />
            </div>
          </div>
          <div className="admin-form-footer">
            <button
              type="button"
              className="button button-outline"
              onClick={() => {
                setThemeText({ primary: '', accent: '' })
                updateTheme({ primary: '', accent: '', radius: 0 })
              }}
            >
              {settings.theme.clear}
            </button>
          </div>
        </section>
      )}

      {tab === 'languages' && (
        <section className="admin-panel" aria-label={settings.tabs.languages}>
          <div className="admin-form-field">
            <span className="admin-field-label" id="enabled-locales-label">
              {settings.languages.enabled}
            </span>
            <div className="locale-toggle-list" role="group" aria-labelledby="enabled-locales-label">
              {adminLocales.map((item) => (
                <label className="checkbox-label" key={item}>
                  <input type="checkbox" checked={enabledLocales.includes(item)} onChange={() => toggleLocale(item)} />
                  <span>{item.toUpperCase()}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="admin-form-field">
            <label htmlFor="default-locale">{settings.languages.default}</label>
            <select
              id="default-locale"
              value={defaultLocale}
              onChange={(event) => updateLocales(enabledLocales, event.target.value as Locale)}
            >
              {enabledLocales.map((item) => (
                <option key={item} value={item}>
                  {item.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          {/* Offered in every locale, not only the enabled ones: the console
              language is the operator's own choice, not what visitors can see. */}
          <div className="admin-form-field">
            <label htmlFor="admin-locale">{settings.languages.console}</label>
            <select id="admin-locale" value={locale} onChange={(event) => setConsoleLocale(event.target.value as Locale)}>
              {consoleLocales.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name}
                </option>
              ))}
            </select>
            <p className="admin-form-hint">{settings.languages.consoleNote}</p>
          </div>
        </section>
      )}

      {tab === 'publish' && (
        <section className="admin-panel" aria-label={settings.tabs.publish}>
          <div className="admin-panel-heading">
            <h2>{settings.publish.title}</h2>
            <span className={`admin-status ${server === 'online' ? 'is-published' : ''}`}>
              {server === 'unknown' ? settings.publish.check : server === 'online' ? settings.publish.online : server === 'signed-out' ? settings.publish.signedOut : settings.publish.offline}
            </span>
          </div>
          <p className="admin-notice">{settings.publish.intro}</p>
          {serverEmail && <p className="admin-form-hint">{serverEmail}</p>}

          <div className="admin-publish-actions">
            <button type="button" className="button button-primary" disabled={busy} onClick={() => void runPublish('publish')}>
              {settings.publish.publish}
            </button>
            <button type="button" className="button button-outline" disabled={busy} onClick={() => void runPublish('pull')}>
              {settings.publish.pull}
            </button>
            <button type="button" className="button button-outline" disabled={busy} onClick={() => void checkServer()}>
              {settings.publish.check}
            </button>
          </div>

          <p className="admin-publish-status" role="status" aria-live="polite">{outcome}</p>
          <p className="admin-notice">{settings.publish.privacy}</p>
        </section>
      )}

      {tab === 'users' && (
        <section className="admin-panel" aria-label={settings.tabs.users}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{copy.messageManager.name}</th>
                  <th>{settings.users.email}</th>
                  <th>{settings.users.role}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <span className="admin-table-title">{settings.users.demoAccount}</span>
                  </td>
                  <td>{demoAdminCredentials.email}</td>
                  <td>
                    <span className="admin-status is-published">{settings.users.adminRole}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="admin-notice">{settings.users.notice}</p>
        </section>
      )}

      {tab === 'email' && (
        <section className="admin-panel" aria-label={settings.tabs.email}>
          <p className="admin-notice">{settings.email.notice}</p>
          <form onSubmit={submitEmail}>
            <div className="admin-form-grid">
              <div className="admin-form-field">
                <label htmlFor="email-host">{settings.email.smtpHost}</label>
                <input
                  id="email-host"
                  value={emailDraft.smtpHost}
                  onChange={(event) => setEmailDraft({ ...emailDraft, smtpHost: event.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="email-port">{settings.email.smtpPort}</label>
                <input
                  id="email-port"
                  inputMode="numeric"
                  value={emailDraft.smtpPort}
                  onChange={(event) => setEmailDraft({ ...emailDraft, smtpPort: event.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="email-user">{settings.email.smtpUser}</label>
                <input
                  id="email-user"
                  value={emailDraft.smtpUser}
                  onChange={(event) => setEmailDraft({ ...emailDraft, smtpUser: event.target.value })}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="email-from">{settings.email.fromEmail}</label>
                <input
                  id="email-from"
                  type="email"
                  value={emailDraft.fromEmail}
                  onChange={(event) => setEmailDraft({ ...emailDraft, fromEmail: event.target.value })}
                />
              </div>
              <div className="admin-form-field is-full">
                <label htmlFor="email-reply">{settings.email.replyTo}</label>
                <input
                  id="email-reply"
                  type="email"
                  value={emailDraft.replyTo}
                  onChange={(event) => setEmailDraft({ ...emailDraft, replyTo: event.target.value })}
                />
              </div>
            </div>
            <div className="admin-form-footer">
              <button type="submit" className="button button-primary">
                {settings.save}
              </button>
            </div>
          </form>
        </section>
      )}

      {confirmReset && (
        <Modal open onClose={() => setConfirmReset(false)} title={settings.reset}>
          <div className="admin-form-footer">
            <button type="button" className="button button-outline" onClick={() => setConfirmReset(false)}>
              {copy.manager.cancel}
            </button>
            <button
              type="button"
              className="button button-danger"
              onClick={() => {
                resetAll()
                const fresh = useSiteSettings.getState()
                setGeneralDraft(fresh.general)
                setThemeText({ primary: fresh.theme.primary, accent: fresh.theme.accent })
                setSeoDraft({
                  defaultTitle: fresh.seo.defaultTitle,
                  defaultDescription: fresh.seo.defaultDescription,
                  keywords: fresh.seo.keywords,
                  routes: Object.fromEntries(seoRoutes.map(({ key }) => [key, { ...fresh.seo[key] }])) as Record<
                    SeoRouteKey,
                    { title: string; description: string }
                  >,
                })
                setEmailDraft(fresh.email)
                setConfirmReset(false)
                flashSaved()
              }}
            >
              {settings.reset}
            </button>
          </div>
        </Modal>
      )}
    </main>
  )
}
