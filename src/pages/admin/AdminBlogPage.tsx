import { useMemo, useState, type FormEvent } from 'react'
import { Plus, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getAdminCopy } from '../../data/adminCopy'
import { type Locale } from '../../data/content'
import { getPhase4Content, type BlogCategory } from '../../data/phase4'
import DOMPurify from 'dompurify'
import { useAdminContent, type ManagedBlogPost } from '../../store/adminContent'
import { Modal } from '../../components/ui'
import { RichTextEditor } from '../../components/ui/RichTextEditor'
import { AdminEmptyState, AdminPageHeader, AdminStatus } from '../../components/admin/AdminPrimitives'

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

export function AdminBlogPage() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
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
  const query = search.trim().toLocaleLowerCase(locale)
  const visiblePosts = useMemo(() => posts.filter((post) => {
    const article = post.translations[locale] ?? post.translations.fr
    return `${article.title} ${article.excerpt} ${article.category}`.toLocaleLowerCase(locale).includes(query)
  }), [locale, posts, query])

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

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft) return
    const currentArticle = draft.translations[activeLocale]
    const hasIntroduction = (value: string) => DOMPurify.sanitize(value, { ALLOWED_TAGS: [] }).trim().length > 0
    if (!currentArticle.title.trim() || !currentArticle.excerpt.trim() || !hasIntroduction(currentArticle.intro)) {
      setError(admin.manager.requiredFields)
      return
    }
    if (draft.status === 'published') {
      const missingTranslation = locales.find((item) => !draft.translations[item].title.trim() || !draft.translations[item].excerpt.trim() || !hasIntroduction(draft.translations[item].intro))
      if (missingTranslation) {
        setActiveLocale(missingTranslation)
        setError(admin.manager.missingTranslations)
        return
      }
    }
    const slug = draft.slug.trim() || slugify(draft.translations.fr.title || currentArticle.title) || `article-${Date.now()}`
    const existing = posts.find((post) => post.slug === slug)
    if (existing && existing.slug !== draft.slug) {
      setError(admin.manager.slugTaken)
      return
    }
    saveBlogPost({ ...draft, slug })
    setDraft(null)
    setError('')
  }

  const startNew = () => { setDraft(newBlogPost()); setActiveLocale(locale); setError('') }

  return <main className="admin-page">
    <AdminPageHeader title={admin.collections.blog} description={admin.dashboardIntro} actions={<button type="button" className="button button-primary" onClick={startNew}><Plus size={16} />{admin.manager.create}</button>} />
    <p className="admin-notice">{admin.login.demo}</p>
    <section className="admin-panel">
      <div className="admin-manager-toolbar"><label className="admin-search"><span className="visually-hidden">{admin.manager.search}</span><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={admin.manager.search} /></label><span className="admin-count">{visiblePosts.length}</span></div>
      {visiblePosts.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{admin.manager.title}</th><th>{admin.manager.label}</th><th>{admin.manager.status}</th><th>{languageCopy.readMinutes}</th><th /></tr></thead><tbody>{visiblePosts.map((post) => { const article = post.translations[locale] ?? post.translations.fr; return <tr key={post.slug}><td><span className="admin-table-title">{article.title}</span><span className="admin-table-subtitle">{post.slug}</span></td><td>{article.category}</td><td><AdminStatus status={post.status} copy={admin} /></td><td>{post.readMinutes}</td><td><div className="admin-table-actions"><button type="button" className="button button-outline" onClick={() => { setDraft(post); setActiveLocale(locale); setError('') }}>{admin.manager.edit}</button><button type="button" className="button button-outline" onClick={() => setPendingDelete(post)}>{admin.manager.delete}</button></div></td></tr> })}</tbody></table></div> : <AdminEmptyState>{admin.manager.empty}</AdminEmptyState>}
    </section>
    {draft && <section className="admin-editor" aria-labelledby="blog-editor-title"><div className="admin-editor-header"><h2 id="blog-editor-title">{posts.some((post) => post.slug === draft.slug) ? admin.manager.edit : admin.manager.create}</h2><button type="button" className="button button-outline" onClick={() => setDraft(null)}>{admin.manager.cancel}</button></div>
      <div className="admin-language-tabs" role="group" aria-label={admin.manager.language}>{locales.map((item) => <button key={item} type="button" aria-pressed={activeLocale === item} onClick={() => setActiveLocale(item)}>{item.toUpperCase()}</button>)}</div>
      <form onSubmit={submit}>
        <div className="admin-form-grid">
          <div className="admin-form-field is-full"><label htmlFor="blog-title">{admin.manager.title} · {activeLocale.toUpperCase()}</label><input id="blog-title" value={draft.translations[activeLocale].title} onChange={(event) => updateArticle('title', event.target.value)} /></div>
          <div className="admin-form-field is-full"><label htmlFor="blog-excerpt">{admin.manager.summary} · {activeLocale.toUpperCase()}</label><textarea id="blog-excerpt" rows={2} value={draft.translations[activeLocale].excerpt} onChange={(event) => updateArticle('excerpt', event.target.value)} /></div>
          <div className="admin-form-field is-full"><label htmlFor="blog-image-alt">{admin.manager.imageAlt} · {activeLocale.toUpperCase()}</label><input id="blog-image-alt" value={draft.translations[activeLocale].imageAlt} onChange={(event) => updateArticle('imageAlt', event.target.value)} /></div>
          <div className="admin-form-field is-full"><label>{admin.manager.body} · {activeLocale.toUpperCase()}</label><RichTextEditor value={draft.translations[activeLocale].intro} label={admin.manager.body} onChange={(value) => updateArticle('intro', value)} /></div>
          <div className="admin-form-field"><label htmlFor="blog-category">{admin.manager.label}</label><select id="blog-category" value={draft.category} onChange={(event) => updateCategory(event.target.value as BlogCategory)}>{categories.map((category) => <option key={category} value={category}>{getPhase4Content(locale).categories[category]}</option>)}</select></div>
          <div className="admin-form-field"><label htmlFor="blog-status">{admin.manager.status}</label><select id="blog-status" value={draft.status} onChange={(event) => setDraft({ ...draft, status:event.target.value as ManagedBlogPost['status'] })}><option value="draft">{admin.manager.draft}</option><option value="published">{admin.manager.published}</option></select></div>
          <div className="admin-form-field"><label htmlFor="blog-date">{admin.messageManager.date}</label><input id="blog-date" type="date" value={draft.publishedAt} onChange={(event) => setDraft({ ...draft, publishedAt:event.target.value })} /></div>
          <div className="admin-form-field"><label htmlFor="blog-read-time">{languageCopy.readMinutes}</label><input id="blog-read-time" type="number" min="1" max="60" value={draft.readMinutes} onChange={(event) => setDraft({ ...draft, readMinutes:Number(event.target.value) })} /></div>
          <div className="admin-form-field is-full"><label htmlFor="blog-image">{admin.manager.image}</label><input id="blog-image" type="url" value={draft.image} onChange={(event) => setDraft({ ...draft, image:event.target.value })} /></div>
        </div>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="admin-form-footer"><button type="button" className="button button-outline" onClick={() => setDraft(null)}>{admin.manager.cancel}</button><button type="submit" className="button button-primary">{admin.manager.save}</button></div>
      </form>
    </section>}
    {pendingDelete && <Modal open onClose={() => setPendingDelete(null)} title={admin.manager.confirmDelete}>
      <p>{pendingDelete.translations[locale]?.title || pendingDelete.translations.fr.title}</p>
      <div className="admin-form-footer">
        <button type="button" className="button button-outline" onClick={() => setPendingDelete(null)}>{admin.manager.cancel}</button>
        <button type="button" className="button button-primary" onClick={() => { deleteBlogPost(pendingDelete.slug); setPendingDelete(null) }}>{admin.manager.delete}</button>
      </div>
    </Modal>}
  </main>
}
