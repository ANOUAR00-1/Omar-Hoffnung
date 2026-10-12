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
  const [title, setTitle] = useState(override.title)
  const [body, setBody] = useState(override.body)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setTitle(override.title)
    setBody(override.body)
    setSaved(false)
  }, [locale, override.title, override.body])

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    saveHeroOverride(locale, { title: title.trim(), body: body.trim() })
    setSaved(true)
  }

  return <main className="admin-page">
    <AdminPageHeader title={copy.contentManager.title} description={copy.contentManager.intro} />
    <p className="admin-notice">{copy.login.demo}</p>
    <section className="admin-panel admin-content-editor">
      <div className="admin-panel-heading"><h2>{copy.contentManager.title}</h2><span className="admin-status">{locale.toUpperCase()}</span></div>
      <form onSubmit={submit}>
        <div className="admin-form-grid">
          <div className="admin-form-field is-full"><label htmlFor="home-hero-title">{copy.contentManager.heroTitle}</label><input id="home-hero-title" required maxLength={120} value={title} onChange={(event) => { setTitle(event.target.value); setSaved(false) }} /></div>
          <div className="admin-form-field is-full"><label htmlFor="home-hero-body">{copy.contentManager.heroBody}</label><textarea id="home-hero-body" required rows={4} maxLength={320} value={body} onChange={(event) => { setBody(event.target.value); setSaved(false) }} /></div>
        </div>
        <div className="admin-form-footer"><button className="button button-primary" type="submit">{copy.manager.save}</button></div>
      </form>
      {saved && <p className="form-success" role="status" aria-live="polite">{copy.contentManager.saved}</p>}
    </section>
  </main>
}
