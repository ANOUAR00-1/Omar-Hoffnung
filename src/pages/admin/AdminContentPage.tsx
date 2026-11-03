import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAdminCopy } from '../../data/adminCopy'
import { type Locale } from '../../data/content'
import { useAdminContent } from '../../store/adminContent'
import { AdminPageHeader } from '../../components/admin/AdminPrimitives'

export function AdminContentPage() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getAdminCopy(locale)
  const override = useAdminContent((state) => state.heroOverrides[locale])
  const saveHeroOverride = useAdminContent((state) => state.saveHeroOverride)
  const [titleLead, setTitleLead] = useState(override.titleLead)
  const [titleAccent, setTitleAccent] = useState(override.titleAccent)
  const [body, setBody] = useState(override.body)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setTitleLead(override.titleLead)
    setTitleAccent(override.titleAccent)
    setBody(override.body)
  }, [locale, override.titleLead, override.titleAccent, override.body])

  // Kept separate from the field re-sync: saving changes the override, and
  // clearing the flag in the same effect unmounted the confirmation before it
  // ever painted.
  useEffect(() => {
    setSaved(false)
  }, [locale])

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    saveHeroOverride(locale, { titleLead: titleLead.trim(), titleAccent: titleAccent.trim(), body: body.trim() })
    setSaved(true)
  }

  return <main className="admin-page">
    <AdminPageHeader title={copy.contentManager.title} description={copy.contentManager.intro} />
    <p className="admin-notice">{copy.contentManager.notice}</p>
    <section className="admin-panel admin-content-editor">
      <div className="admin-panel-heading"><h2>{copy.contentManager.title}</h2><span className="admin-status">{locale.toUpperCase()}</span></div>
      <form onSubmit={submit}>
        <div className="admin-form-grid">
          <div className="admin-form-field is-full"><label htmlFor="home-hero-title-lead">{copy.contentManager.heroTitleLead}</label><input id="home-hero-title-lead" required maxLength={80} value={titleLead} onChange={(event) => { setTitleLead(event.target.value); setSaved(false) }} /></div>
          <div className="admin-form-field is-full"><label htmlFor="home-hero-title-accent">{copy.contentManager.heroTitle}</label><input id="home-hero-title-accent" required maxLength={80} value={titleAccent} onChange={(event) => { setTitleAccent(event.target.value); setSaved(false) }} /></div>
          <div className="admin-form-field is-full"><label htmlFor="home-hero-body">{copy.contentManager.heroBody}</label><textarea id="home-hero-body" required rows={4} maxLength={320} value={body} onChange={(event) => { setBody(event.target.value); setSaved(false) }} /></div>
        </div>
        <div className="admin-form-footer"><button className="button button-primary" type="submit">{copy.manager.save}</button></div>
      </form>
      {saved && <p className="form-success" role="status" aria-live="polite">{copy.contentManager.saved}</p>}
    </section>
  </main>
}
