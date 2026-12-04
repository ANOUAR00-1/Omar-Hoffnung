import { useMemo, useState, type FormEvent } from 'react'
import { FileText, Plus, Search } from 'lucide-react'
import { getAdminCopy } from '../../data/adminCopy'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { type Locale } from '../../data/content'
import { getPhase4Content, type BlogCategory } from '../../data/phase4'
import DOMPurify from 'dompurify'
import { useAdminContent, type ManagedBlogPost } from '../../store/adminContent'
import { Modal } from '../../components/ui'
import { RichTextEditor } from '../../components/ui/RichTextEditor'
import { isUsableImageLink } from '../../lib/imageLink'
import { AdminEmptyState, AdminRowMenu, AdminStatus } from '../../components/admin/AdminPrimitives'
import { AdminWizardDialog } from '../../components/admin/AdminWizardDialog'

const locales: Locale[] = ['fr', 'en', 'ar']
const categories: BlogCategory[] = ['basics', 'vocabulary', 'study']

function slugify(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function newBlogPost(): ManagedBlogPost {
  return {
    slug: '',
    category: 'basics',
    publishedAt: new Date().toISOString().slice(0, 10),
    readMinutes: 4,
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85',
    status: 'draft',
    translations: {
      fr:{category:getPhase4Content('fr').categories.basics,title:'',excerpt:'',imageAlt:'',intro:'',sections:[]},
      en:{category:getPhase4Content('en').categories.basics,title:'',excerpt:'',imageAlt:'',intro:'',sections:[]},
      ar:{category:getPhase4Content('ar').categories.basics,title:'',excerpt:'',imageAlt:'',intro:'',sections:[]},
    },
  }
}

const hasIntroduction = (value: string) => DOMPurify.sanitize(value, { ALLOWED_TAGS: [] }).trim().length > 0
/** Which step of the wizard holds what this locale is still missing. */
const missingStepFor = (translation: ManagedBlogPost['translations']['fr']) => (!translation.title.trim() || !translation.excerpt.trim() ? 0 : 1)

export function AdminBlogPage() {
  const locale = useAdminLocaleValue()
  const admin = getAdminCopy(locale)
  const languageCopy = getPhase4Content(locale).blog
  const posts = useAdminContent((state) => state.blogPosts)
  const saveBlogPost = useAdminContent((state) => state.saveBlogPost)
  const deleteBlogPost = useAdminContent((state) => state.deleteBlogPost)
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState<ManagedBlogPost | null>(null)
  const [pendingDelete, setPendingDelete] = useState<ManagedBlogPost | null>(null)
  const [activeLocale, setActiveLocale] = useState<Locale>(locale)
  const [error, setError] = useState('')
  const [step, setStep] = useState(0)
  const query = search.trim().toLocaleLowerCase(locale)
  const visiblePosts = useMemo(() => posts.filter((post) => {
    const article = post.translations[locale] ?? post.translations.fr
    return `${article.title} ${article.excerpt} ${article.category}`.toLocaleLowerCase(locale).includes(query)
  }), [locale, posts, query])

  const steps = [
    { id: 'text', label: admin.wizard.text },
    { id: 'content', label: admin.wizard.content },
    { id: 'publish', label: admin.wizard.publish },
  ]

  const updateArticle = (field: 'title' | 'excerpt' | 'intro' | 'imageAlt', value: string) => {
    if (!draft) return
    setDraft({ ...draft, translations:{...draft.translations,[activeLocale]:{...draft.translations[activeLocale],[field]:value}} })
    setError('')
  }

  const updateCategory = (category: BlogCategory) => {
    if (!draft) return
    const nextTranslations = Object.fromEntries(locales.map((item) => [item, { ...draft.translations[item], category:getPhase4Content(item).categories[category] }])) as ManagedBlogPost['translations']
    setDraft({ ...draft, category, translations:nextTranslations })
  }

  const article = draft?.translations[activeLocale]
  const missingHere = !!article && (!article.title.trim() || !article.excerpt.trim() || !hasIntroduction(article.intro))
  const badImage = !!draft && !isUsableImageLink(draft.image)
  const problemSteps = article ? [
    !article.title.trim() || !article.excerpt.trim() ? 0 : -1,
    !hasIntroduction(article.intro) ? 1 : -1,
    badImage ? 2 : -1,
  ].filter((index) => index >= 0) : []

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft || !article) return
    if (missingHere) {
      setError(admin.manager.requiredFields)
      setStep(missingStepFor(article))
      return
    }
    if (draft.status === 'published') {
      const missingTranslation = locales.find((item) => !draft.translations[item].title.trim() || !draft.translations[item].excerpt.trim() || !hasIntroduction(draft.translations[item].intro))
      if (missingTranslation) {
        setActiveLocale(missingTranslation)
        setStep(missingStepFor(draft.translations[missingTranslation]))
        setError(admin.manager.missingTranslations)
        return
      }
    }
    if (badImage) {
      setError(admin.wizard.invalidUrl)
      setStep(2)
      return
    }
    const slug = draft.slug.trim() || slugify(draft.translations.fr.title || article.title) || `article-${Date.now()}`
    const existing = posts.find((post) => post.slug === slug)
    if (existing && existing.slug !== draft.slug) {
      setError(admin.manager.slugTaken)
      return
    }
    saveBlogPost({ ...draft, slug, image: draft.image.trim() })
    setDraft(null)
    setError('')
  }

  const startNew = () => { setDraft(newBlogPost()); setActiveLocale(locale); setError(''); setStep(0) }
  const startEdit = (post: ManagedBlogPost) => { setDraft(post); setActiveLocale(locale); setError(''); setStep(0) }

  // Steps 1 and 2 edit the same per-locale record, so the locale rail shows on both.
  const localeTabs = <div className="admin-language-tabs" role="group" aria-label={admin.manager.language}>{locales.map((item) => <button key={item} type="button" aria-pressed={activeLocale === item} onClick={() => setActiveLocale(item)}>{item.toUpperCase()}</button>)}</div>

  return <main className="admin-page">
    <div className="admin-header-row">
      <div>
        <h1 className="admin-header-title">{admin.collections.blog}</h1>
        <p className="admin-header-desc">{admin.dashboardIntro}</p>
      </div>
      <div className="admin-header-actions">
        <button type="button" className="button button-primary" onClick={startNew}>
          <Plus size={16} />{admin.manager.create}
        </button>
      </div>
    </div>
    <section className="admin-panel">
      <div className="admin-manager-toolbar"><label className="admin-search"><span className="visually-hidden">{admin.manager.search}</span><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={admin.manager.search} /></label><span className="admin-count">{visiblePosts.length}</span></div>
      {visiblePosts.length ? <div className="admin-table-wrap"><table className="admin-table admin-table--blog" role="table"><thead role="rowgroup"><tr role="row"><th className="col-identity" scope="col" role="columnheader">{admin.manager.title}</th><th className="col-meta" scope="col" role="columnheader">{admin.manager.label}</th><th className="col-state" scope="col" role="columnheader">{admin.manager.status}</th><th className="col-meta col-num" scope="col" role="columnheader">{languageCopy.readMinutes}</th><th className="col-actions" scope="col" role="columnheader"><span className="visually-hidden">{admin.manager.edit}</span></th></tr></thead><tbody role="rowgroup">{visiblePosts.map((post) => { const row = post.translations[locale] ?? post.translations.fr; const items = [{ key: 'edit', label: admin.manager.edit, onSelect: () => startEdit(post) }, { key: 'delete', label: admin.manager.delete, destructive: true, onSelect: () => setPendingDelete(post) }]; return <tr key={post.slug} role="row"><td className="col-identity" role="cell" data-label={admin.manager.title}><span className="admin-table-clamp"><span className="admin-table-title">{row.title}</span><span className="admin-table-subtitle">{post.slug}</span></span></td><td className="col-meta" role="cell" data-label={admin.manager.label}><span className="admin-chip">{row.category}</span></td><td className="col-state" role="cell" data-label={admin.manager.status}><AdminStatus status={post.status} copy={admin} /></td><td className="col-meta col-num" role="cell" data-label={languageCopy.readMinutes}>{post.readMinutes}</td><td className="col-actions" role="cell"><div className="admin-table-actions"><button type="button" className="button" onClick={() => startEdit(post)}>{admin.manager.edit}</button><button type="button" className="button is-destructive" onClick={() => setPendingDelete(post)}>{admin.manager.delete}</button></div><AdminRowMenu label={admin.manager.actions} trigger="icon" items={items} /></td></tr> })}</tbody></table></div> : <AdminEmptyState>{admin.manager.empty}</AdminEmptyState>}
    </section>

    {draft && article && <AdminWizardDialog
      open
      title={posts.some((post) => post.slug === draft.slug) ? admin.manager.edit : admin.manager.create}
      description={admin.wizard.intro}
      icon={<FileText size={18} aria-hidden="true" />}
      steps={steps}
      activeStep={step}
      onStepChange={setStep}
      onClose={() => setDraft(null)}
      onSubmit={submit}
      closeLabel={admin.manager.close}
      problemSteps={problemSteps}
      footer={<>
        {error && <p className="admin-wizard__note" role="alert">{error}</p>}
        <button type="button" className="button button-outline" onClick={() => setDraft(null)}>{admin.manager.cancel}</button>
        {step > 0 && <button type="button" className="button button-outline" onClick={() => setStep(step - 1)}>{admin.wizard.back}</button>}
        {step < steps.length - 1
          ? <button key="next" type="button" className="button button-primary" onClick={() => setStep(step + 1)}>{admin.wizard.next}</button>
          : <button key="save" type="submit" className="button button-primary">{admin.manager.save}</button>}
      </>}
    >
      {step !== 2 && <>{localeTabs}<p className="admin-form-hint">{admin.manager.language} · {activeLocale.toUpperCase()}</p></>}
        <div className="admin-form-grid">
          {step === 0 && <>
            <div className="admin-form-field is-full"><label htmlFor="blog-title">{admin.manager.title} · {activeLocale.toUpperCase()}</label><input id="blog-title" value={article.title} onChange={(event) => updateArticle('title', event.target.value)} /></div>
            <div className="admin-form-field is-full"><label htmlFor="blog-excerpt">{admin.manager.summary} · {activeLocale.toUpperCase()}</label><textarea id="blog-excerpt" rows={2} value={article.excerpt} onChange={(event) => updateArticle('excerpt', event.target.value)} /></div>
            <div className="admin-form-field is-full"><label htmlFor="blog-image-alt">{admin.manager.imageAlt} · {activeLocale.toUpperCase()}</label><input id="blog-image-alt" value={article.imageAlt} onChange={(event) => updateArticle('imageAlt', event.target.value)} /></div>
          </>}
          {step === 1 && <div className="admin-form-field is-full"><label>{admin.manager.body} · {activeLocale.toUpperCase()}</label><RichTextEditor value={article.intro} label={admin.manager.body} labels={admin.editor} onChange={(value) => updateArticle('intro', value)} /></div>}
          {step === 2 && <>
            <div className="admin-form-field"><label htmlFor="blog-category">{admin.manager.label}</label><select id="blog-category" value={draft.category} onChange={(event) => updateCategory(event.target.value as BlogCategory)}>{categories.map((category) => <option key={category} value={category}>{getPhase4Content(locale).categories[category]}</option>)}</select></div>
            <div className="admin-form-field"><label htmlFor="blog-status">{admin.manager.status}</label><select id="blog-status" value={draft.status} onChange={(event) => setDraft({ ...draft, status:event.target.value as ManagedBlogPost['status'] })}><option value="draft">{admin.manager.draft}</option><option value="published">{admin.manager.published}</option></select></div>
            <div className="admin-form-field"><label htmlFor="blog-date">{admin.manager.date}</label><input id="blog-date" type="date" value={draft.publishedAt} onChange={(event) => setDraft({ ...draft, publishedAt:event.target.value })} /></div>
            <div className="admin-form-field"><label htmlFor="blog-read-time">{languageCopy.readMinutes}</label><input id="blog-read-time" type="number" min="1" max="60" value={draft.readMinutes} onChange={(event) => setDraft({ ...draft, readMinutes:Number(event.target.value) })} /></div>
            <div className="admin-form-field is-full">
              <label htmlFor="blog-image">{admin.manager.image}</label>
              <input id="blog-image" type="url" dir="ltr" value={draft.image} onChange={(event) => { setDraft({ ...draft, image:event.target.value }); setError('') }} aria-invalid={badImage || undefined} />
              {badImage && <span className="field-error" role="alert">{admin.wizard.invalidUrl}</span>}
            </div>
          </>}
        </div>
    </AdminWizardDialog>}

    {pendingDelete && <Modal open onClose={() => setPendingDelete(null)} title={admin.manager.confirmDelete}>
      <p>{pendingDelete.translations[locale]?.title || pendingDelete.translations.fr.title}</p>
      <div className="admin-form-footer">
        <button type="button" className="button button-outline" onClick={() => setPendingDelete(null)}>{admin.manager.cancel}</button>
        <button type="button" className="button button-danger" onClick={() => { deleteBlogPost(pendingDelete.slug); setPendingDelete(null) }}>{admin.manager.delete}</button>
      </div>
    </Modal>}
  </main>
}
