import { useMemo, useState } from 'react'
import { FileText, Plus, Search } from 'lucide-react'
import { getAdminCopy } from '../../data/adminCopy'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { type Locale } from '../../data/content'
import { getLocalizedAdminText, type AdminCollection, type AdminRecord, useAdminContent } from '../../store/adminContent'
import { Modal } from '../../components/ui'
import { newId } from '../../lib/id'
import { isUsableImageLink } from '../../lib/imageLink'
import { AdminEmptyState, AdminPageHeader, AdminStatus } from '../../components/admin/AdminPrimitives'
import { AdminWizardDialog } from '../../components/admin/AdminWizardDialog'

const locales: Locale[] = ['fr', 'en', 'ar']

function emptyRecord(): AdminRecord {
  const blank = { title:'', label:'', summary:'', body:'' }
  return { id:newId(), translations:{fr:{...blank},en:{...blank},ar:{...blank}}, imageUrl:'', status:'draft', rating:0, updatedAt:new Date().toISOString() }
}

export function AdminCollectionPage({ collection }: { collection: AdminCollection }) {
  const locale = useAdminLocaleValue()
  const copy = getAdminCopy(locale)
  const records = useAdminContent((state) => state.records[collection])
  const saveRecord = useAdminContent((state) => state.saveRecord)
  const deleteRecord = useAdminContent((state) => state.deleteRecord)
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState<AdminRecord | null>(null)
  const [pendingDelete, setPendingDelete] = useState<AdminRecord | null>(null)
  const [activeLocale, setActiveLocale] = useState<Locale>(locale)
  const [error, setError] = useState('')
  const [step, setStep] = useState(0)
  const title = copy.collections[collection]
  const query = search.trim().toLocaleLowerCase(locale)
  const visibleRecords = useMemo(() => records.filter((record) => {
    const text = getLocalizedAdminText(record, locale)
    return `${text.title} ${text.label} ${text.summary}`.toLocaleLowerCase(locale).includes(query)
  }), [records, locale, query])

  const steps = [{ id: 'text', label: copy.wizard.text }, { id: 'media', label: copy.wizard.mediaStatus }]

  const setTranslation = (field: keyof AdminRecord['translations'][Locale], value: string) => {
    if (!draft) return
    setDraft({ ...draft, translations:{...draft.translations,[activeLocale]:{...draft.translations[activeLocale],[field]:value}} })
    setError('')
  }

  // The rail marks a step only when that step holds what will block the save.
  const hasTitle = !!draft && Object.values(draft.translations).some((translation) => translation.title.trim())
  const hasDescription = !!draft && Object.values(draft.translations).some((translation) => translation.summary.trim() || translation.body.trim())
  const publishIncomplete = !!draft && draft.status === 'published' && (!hasTitle || !hasDescription)
  const badImage = !!draft && !isUsableImageLink(draft.imageUrl)
  const problemSteps = [publishIncomplete ? 0 : -1, badImage ? 1 : -1].filter((index) => index >= 0)

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft) return
    if (publishIncomplete) {
      setError(copy.manager.requiredFields)
      setStep(0)
      return
    }
    if (badImage) {
      setError(copy.wizard.invalidUrl)
      setStep(1)
      return
    }
    saveRecord(collection, {
      ...draft,
      imageUrl: draft.imageUrl.trim(),
      rating: collection === 'testimonials' ? Math.min(5, Math.max(0, Math.round(Number(draft.rating) || 0))) : draft.rating,
      updatedAt:new Date().toISOString(),
    })
    setDraft(null)
    setError('')
  }

  const startNew = () => { setDraft(emptyRecord()); setActiveLocale(locale); setError(''); setStep(0) }
  const startEdit = (record: AdminRecord) => { setDraft(record); setActiveLocale(locale); setError(''); setStep(0) }

  return <main className="admin-page">
    <AdminPageHeader title={title} description={copy.dashboardIntro} actions={<button className="button button-primary" type="button" onClick={startNew}><Plus size={16} />{copy.manager.create}</button>} />
    <section className="admin-panel">
      <div className="admin-manager-toolbar"><label className="admin-search"><span className="visually-hidden">{copy.manager.search}</span><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={copy.manager.search} /></label><span className="admin-count">{visibleRecords.length}</span></div>
      {visibleRecords.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{copy.manager.title}</th><th>{copy.manager.label}</th><th>{copy.manager.status}</th><th><span className="visually-hidden">{copy.manager.edit}</span></th></tr></thead><tbody>{visibleRecords.map((record) => { const text = getLocalizedAdminText(record, locale); return <tr key={record.id}><td><span className="admin-table-title">{text.title || '—'}</span><span className="admin-table-subtitle">{text.summary}</span></td><td>{text.label || '—'}</td><td><AdminStatus status={record.status} copy={copy} /></td><td><div className="admin-table-actions"><button type="button" className="button button-outline" onClick={() => startEdit(record)}>{copy.manager.edit}</button><button type="button" className="button button-outline" onClick={() => setPendingDelete(record)}>{copy.manager.delete}</button></div></td></tr> })}</tbody></table></div> : <AdminEmptyState>{copy.manager.empty}</AdminEmptyState>}
    </section>

    {draft && <AdminWizardDialog
      open
      title={records.some((record) => record.id === draft.id) ? copy.manager.edit : copy.manager.create}
      description={copy.wizard.intro}
      icon={<FileText size={18} aria-hidden="true" />}
      steps={steps}
      activeStep={step}
      onStepChange={setStep}
      onClose={() => setDraft(null)}
      onSubmit={submit}
      closeLabel={copy.manager.close}
      problemSteps={problemSteps}
      footer={<>
        {error && <p className="admin-wizard__note" role="alert">{error}</p>}
        <button type="button" className="button button-outline" onClick={() => setDraft(null)}>{copy.manager.cancel}</button>
        {step === 0 ? <>
          <button key="next" type="button" className="button button-primary" onClick={() => setStep(1)}>{copy.wizard.next}</button>
        </> : <>
          <button type="button" className="button button-outline" onClick={() => setStep(0)}>{copy.wizard.back}</button>
          <button key="save" type="submit" className="button button-primary">{copy.manager.save}</button>
        </>}
      </>}
    >
      {step === 0 && <div className="admin-language-tabs" role="group" aria-label={copy.manager.language}>{locales.map((item) => <button key={item} type="button" aria-pressed={activeLocale === item} onClick={() => setActiveLocale(item)}>{item.toUpperCase()}</button>)}</div>}
      <div className="admin-form-grid">
        {step === 0 ? <>
          <div className="admin-form-field is-full"><label htmlFor="record-title">{copy.manager.title} · {activeLocale.toUpperCase()}</label><input id="record-title" value={draft.translations[activeLocale].title} onChange={(event) => setTranslation('title', event.target.value)} /></div>
          <div className="admin-form-field is-full"><label htmlFor="record-label">{copy.manager.label} · {activeLocale.toUpperCase()}</label><input id="record-label" value={draft.translations[activeLocale].label} onChange={(event) => setTranslation('label', event.target.value)} /></div>
          <div className="admin-form-field is-full"><label htmlFor="record-summary">{copy.manager.summary} · {activeLocale.toUpperCase()}</label><input id="record-summary" value={draft.translations[activeLocale].summary} onChange={(event) => setTranslation('summary', event.target.value)} /></div>
          <div className="admin-form-field is-full"><label htmlFor="record-body">{copy.manager.body} · {activeLocale.toUpperCase()}</label><textarea id="record-body" rows={4} value={draft.translations[activeLocale].body} onChange={(event) => setTranslation('body', event.target.value)} /></div>
        </> : <>
          <div className="admin-form-field is-full">
            <label htmlFor="record-image">{copy.manager.image}</label>
            <input id="record-image" type="url" value={draft.imageUrl} onChange={(event) => { setDraft({ ...draft, imageUrl:event.target.value }); setError('') }} aria-invalid={badImage || undefined} />
            {badImage && <span className="field-error" role="alert">{copy.wizard.invalidUrl}</span>}
          </div>
          <div className="admin-form-field"><label htmlFor="record-status">{copy.manager.status}</label><select id="record-status" value={draft.status} onChange={(event) => setDraft({ ...draft, status:event.target.value as AdminRecord['status'] })}><option value="draft">{copy.manager.draft}</option><option value="published">{copy.manager.published}</option></select></div>
          {collection === 'testimonials' && <div className="admin-form-field"><label htmlFor="record-rating">{copy.manager.rating}</label><input id="record-rating" type="number" min="1" max="5" value={draft.rating || ''} onChange={(event) => setDraft({ ...draft, rating:Number(event.target.value) })} /><span className="admin-form-hint">1–5</span></div>}
        </>}
      </div>
    </AdminWizardDialog>}

    {pendingDelete && <Modal open onClose={() => setPendingDelete(null)} title={copy.manager.confirmDelete}>
      <p>{getLocalizedAdminText(pendingDelete, locale).title}</p>
      <div className="admin-form-footer">
        <button type="button" className="button button-outline" onClick={() => setPendingDelete(null)}>{copy.manager.cancel}</button>
        <button type="button" className="button button-danger" onClick={() => { deleteRecord(collection, pendingDelete.id); setPendingDelete(null) }}>{copy.manager.delete}</button>
      </div>
    </Modal>}
  </main>
}
