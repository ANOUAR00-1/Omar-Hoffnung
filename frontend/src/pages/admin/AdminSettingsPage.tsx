import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getAdminCopy } from '../../data/adminCopy'
import { useAdminLocale, useAdminLocaleValue } from '../../store/adminLocale'
import { type Locale } from '../../data/content'
import { useSiteSettings, type GeneralSettings } from '../../store/siteSettings'
import { publishLocal, pullServer, sessionStatus, type PublishOutcome } from '../../lib/contentClient'
import { Modal } from '../../components/ui'

type SettingsTab = 'general' | 'languages' | 'publish'

type ServerState = 'unknown' | 'online' | 'signed-out' | 'offline'

const adminLocales: Locale[] = ['fr', 'en', 'ar']

// Each language is written in its own script, so an operator who cannot read
// the current console language can still leave it.
const consoleLocales: { code: Locale; name: string }[] = [
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'العربية' },
]

export function AdminSettingsPage() {
  const locale = useAdminLocaleValue()
  const setConsoleLocale = useAdminLocale((state) => state.setLocale)
  const copy = getAdminCopy(locale)
  const settings = copy.siteSettings
  const [searchParams] = useSearchParams()
  const initialTab = searchParams.get('tab')
  const [tab, setTab] = useState<SettingsTab>(initialTab === 'publish' ? 'publish' : 'general')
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
        : settings.publish[result.reason],
    )
    setBusy(false)
  }

  const general = useSiteSettings((state) => state.general)
  const enabledLocales = useSiteSettings((state) => state.enabledLocales)
  const defaultLocale = useSiteSettings((state) => state.defaultLocale)
  const updateGeneral = useSiteSettings((state) => state.updateGeneral)
  const updateLocales = useSiteSettings((state) => state.updateLocales)
  const resetAll = useSiteSettings((state) => state.resetAll)

  const [generalDraft, setGeneralDraft] = useState<GeneralSettings>(general)

  // The save bar states the pending work in words, not by colour alone, so an
  // operator can read whether the panel still holds unsaved edits.
  const generalDirty = JSON.stringify(generalDraft) !== JSON.stringify(general)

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

  const toggleLocale = (item: Locale) => {
    const next = enabledLocales.includes(item) ? enabledLocales.filter((entry) => entry !== item) : [...enabledLocales, item]
    if (!next.length) return
    updateLocales(next, next.includes(defaultLocale) ? defaultLocale : next[0])
  }

  const tabs: { key: SettingsTab; label: string }[] = [
    { key: 'general', label: settings.tabs.general },
    { key: 'languages', label: settings.tabs.languages },
    { key: 'publish', label: settings.tabs.publish },
  ]

  return (
    <main className="admin-page">
      <div className="admin-header-row">
        <div>
          <h1 className="admin-header-title">{copy.settings}</h1>
          <p className="admin-header-desc">{settings.intro}</p>
        </div>
        <div className="admin-header-actions">
          <button type="button" className="button button-outline" onClick={() => setConfirmReset(true)}>
            {settings.reset}
          </button>
        </div>
      </div>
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
            <fieldset className="admin-fieldset">
              <legend>{settings.groups.identity}</legend>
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
              </div>
            </fieldset>
            <fieldset className="admin-fieldset">
              <legend>{settings.groups.contact}</legend>
              <div className="admin-form-grid">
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
                    dir="ltr"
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
                    dir="ltr"
                    value={generalDraft.mapsQuery}
                    onChange={(event) => setGeneralDraft({ ...generalDraft, mapsQuery: event.target.value })}
                  />
                </div>
              </div>
            </fieldset>
            <fieldset className="admin-fieldset">
              <legend>{settings.groups.social}</legend>
              <div className="admin-form-grid">
                <div className="admin-form-field">
                  <label htmlFor="settings-instagram">{settings.general.instagramUrl}</label>
                  <input
                    id="settings-instagram"
                    type="url"
                    dir="ltr"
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
              </div>
            </fieldset>
            <div className="admin-form-footer is-sticky">
              <p className="admin-form-status" data-state={generalDirty ? 'dirty' : 'clean'}>
                {generalDirty ? settings.unsavedChanges : settings.allSaved}
              </p>
              <button type="submit" className="button button-primary">
                {settings.save}
              </button>
            </div>
          </form>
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
        <section className="admin-panel admin-publish-panel" aria-label={settings.tabs.publish}>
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
