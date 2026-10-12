import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Search } from 'lucide-react'
import { getAdminCopy } from '../../data/adminCopy'
import { type Locale } from '../../data/content'
import { getLocalizedAdminText, type AdminCollection, type AdminRecord, useAdminContent } from '../../store/adminContent'
import { Modal } from '../../components/ui'
import { newId } from '../../lib/id'
import { AdminEmptyState, AdminPageHeader, AdminStatus } from '../../components/admin/AdminPrimitives'

const locales: Locale[] = ['fr', 'en', 'ar']

function emptyRecord(): AdminRecord {
  const blank = { title:'', label:'', summary:'', body:'' }
  return { id:newId(), translations:{fr:{...blank},en:{...blank},ar:{...blank}}, imageUrl:'', status:'draft', rating:0, updatedAt:new Date().toISOString() }
}

export function AdminCollectionPage({ collection }: { collection: AdminCollection }) {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getAdminCopy(locale)
  const records = useAdminContent((state) => state.records[collection])
  const saveRecord = useAdminContent((state) => state.saveRecord)
  const deleteRecord = useAdminContent((state) => state.deleteRecord)
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState<AdminRecord | null>(null)
  const [pendingDelete, setPendingDelete] = useState<AdminRecord | null>(null)
  const [activeLocale, setActiveLocale] = useState<Locale>(locale)
  const [error, setError] = useState('')
  const title = copy.collections[collection]
  const query = search.trim().toLocaleLowerCase(locale)
  const visibleRecords = useMemo(() => records.filter((record) => {
    const text = getLocalizedAdminText(record, locale)
    return `${text.title} ${text.label} ${text.summary}`.toLocaleLowerCase(locale).includes(query)
  }), [records, locale, query])

  const setTranslation = (field: keyof AdminRecord['translations'][Locale], value: string) => {
    if (!draft) return
    setDraft({ ...draft, translations:{...draft.translations,[activeLocale]:{...draft.translations[activeLocale],[field]:value}} })
    setError('')
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft) return
    const hasTitle = Object.values(draft.translations).some((translation) => translation.title.trim())
    const hasDescription = Object.values(draft.translations).some((translation) => translation.summary.trim() || translation.body.trim())
    if (draft.status === 'published' && (!hasTitle || !hasDescription)) {
      setError(copy.manager.requiredFields)
      return
    }
    saveRecord(collection, {
      ...draft,
      rating: collection === 'testimonials' ? Math.min(5, Math.max(0, Math.round(Number(draft.rating) || 0))) : draft.rating,
      updatedAt:new Date().toISOString(),
    })
    setDraft(null)
    setError('')
  }

  const startNew = () => { setDraft(emptyRecord()); setActiveLocale(locale); setError('') }
  const startEdit = (record: AdminRecord) => { setDraft(record); setActiveLocale(locale); setError('') }

  return <main className="admin-page">
    <AdminPageHeader title={title} description={copy.dashboardIntro} actions={<button className="button button-primary" type="button" onClick={startNew}><Plus size={16} />{copy.manager.create}</button>} />
    <p className="admin-notice">{copy.login.demo}</p>
    <section className="admin-panel">
      <div className="admin-manager-toolbar"><label className="admin-search"><span className="visually-hidden">{copy.manager.search}</span><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={copy.manager.search} /></label><span className="admin-count">{visibleRecords.length}</span></div>
      {visibleRecords.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{copy.manager.title}</th><th>{copy.manager.label}</th><th>{copy.manager.status}</th><th><span className="visually-hidden">{copy.manager.edit}</span></th></tr></thead><tbody>{visibleRecords.map((record) => { const text = getLocalizedAdminText(record, locale); return <tr key={record.id}><td><span className="admin-table-title">{text.title || '—'}</span><span className="admin-table-subtitle">{text.summary}</span></td><td>{text.label || '—'}</td><td><AdminStatus status={record.status} copy={copy} /></td><td><div className="admin-table-actions"><button type="button" className="button button-outline" onClick={() => startEdit(record)}>{copy.manager.edit}</button><button type="button" className="button button-outline" onClick={() => setPendingDelete(record)}>{copy.manager.delete}</button></div></td></tr> })}</tbody></table></div> : <AdminEmptyState>{copy.manager.empty}</AdminEmptyState>}
    </section>
    {draft && <section className="admin-editor" aria-labelledby="admin-editor-title"><div className="admin-editor-header"><h2 id="admin-editor-title">{records.some((record) => record.id === draft.id) ? copy.manager.edit : copy.manager.create}</h2><button type="button" className="button button-outline" onClick={() => setDraft(null)}>{copy.manager.cancel}</button></div>
      <div className="admin-language-tabs" role="group" aria-label={copy.manager.language}>{locales.map((item) => <button key={item} type="button" aria-pressed={activeLocale === item} onClick={() => setActiveLocale(item)}>{item.toUpperCase()}</button>)}</div>
      <form onSubmit={submit}>
        <div className="admin-form-grid">
          <div className="admin-form-field"><label htmlFor="record-title">{copy.manager.title} · {activeLocale.toUpperCase()}</label><input id="record-title" value={draft.translations[activeLocale].title} onChange={(event) => setTranslation('title', event.target.value)} /></div>
          <div className="admin-form-field"><label htmlFor="record-label">{copy.manager.label} · {activeLocale.toUpperCase()}</label><input id="record-label" value={draft.translations[activeLocale].label} onChange={(event) => setTranslation('label', event.target.value)} /></div>
          <div className="admin-form-field is-full"><label htmlFor="record-summary">{copy.manager.summary} · {activeLocale.toUpperCase()}</label><input id="record-summary" value={draft.translations[activeLocale].summary} onChange={(event) => setTranslation('summary', event.target.value)} /></div>
          <div className="admin-form-field is-full"><label htmlFor="record-body">{copy.manager.body} · {activeLocale.toUpperCase()}</label><textarea id="record-body" rows={4} value={draft.translations[activeLocale].body} onChange={(event) => setTranslation('body', event.target.value)} /></div>
          <div className="admin-form-field is-full"><label htmlFor="record-image">{copy.manager.image}</label><input id="record-image" type="url" value={draft.imageUrl} onChange={(event) => setDraft({ ...draft, imageUrl:event.target.value })} /></div>
          <div className="admin-form-field"><label htmlFor="record-status">{copy.manager.status}</label><select id="record-status" value={draft.status} onChange={(event) => setDraft({ ...draft, status:event.target.value as AdminRecord['status'] })}><option value="draft">{copy.manager.draft}</option><option value="published">{copy.manager.published}</option></select></div>
          {collection === 'testimonials' && <div className="admin-form-field"><label htmlFor="record-rating">{copy.manager.rating}</label><input id="record-rating" type="number" min="1" max="5" value={draft.rating || ''} onChange={(event) => setDraft({ ...draft, rating:Number(event.target.value) })} /></div>}
        </div>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="admin-form-footer"><button type="button" className="button button-outline" onClick={() => setDraft(null)}>{copy.manager.cancel}</button><button type="submit" className="button button-primary">{copy.manager.save}</button></div>
      </form>
    </section>}
    {pendingDelete && <Modal open onClose={() => setPendingDelete(null)} title={copy.manager.confirmDelete}>
      <p>{getLocalizedAdminText(pendingDelete, locale).title}</p>
      <div className="admin-form-footer">
        <button type="button" className="button button-outline" onClick={() => setPendingDelete(null)}>{copy.manager.cancel}</button>
        <button type="button" className="button button-primary" onClick={() => { deleteRecord(collection, pendingDelete.id); setPendingDelete(null) }}>{copy.manager.delete}</button>
      </div>
    </Modal>}
  </main>
}
