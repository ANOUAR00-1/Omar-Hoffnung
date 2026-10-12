import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Search } from 'lucide-react'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { getContent, type Locale } from '../../data/content'
import { getPhase4Content, type BlogCategory } from '../../data/phase4'
import { useAdminContent } from '../../store/adminContent'
import { useSubmissions } from '../../store/submissions'
import { BlogPostCard } from '../../components/sections/BlogPostCard'
import { PageHero, SectionHeading } from '../../components/sections/PublicSections'

type NewsletterValues = { email: string; consent: boolean }

function NewsletterSignup({ locale }: { locale: Locale }) {
  const copy = getPhase4Content(locale).blog
  const saveSubscriber = useSubmissions((state) => state.subscribe)
  const [result, setResult] = useState('')
  const schema = useMemo(() => z.object({
    email: z.string().trim().min(1, copy.requiredEmail).email(copy.invalidEmail),
    consent: z.boolean().refine(Boolean, copy.consentError),
  }), [copy.consentError, copy.invalidEmail, copy.requiredEmail])
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<NewsletterValues>({ resolver: zodResolver(schema), defaultValues: { email: '', consent: false } })

  const onSubmit = (values: NewsletterValues) => {
    const added = saveSubscriber(values.email)
    setResult(added ? copy.newsletterSuccess : copy.newsletterDuplicate)
    reset()
  }

  return <section className="newsletter-section" aria-labelledby="newsletter-title">
    <div className="newsletter-copy"><p className="eyebrow">Omars Hoffnung · Agadir</p><h2 id="newsletter-title">{copy.newsletterTitle}</h2><p>{copy.newsletterBody}</p><small>{copy.newsletterDemo}</small></div>
    <form className="newsletter-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="newsletter-email">{copy.emailLabel}</label>
      <div className="newsletter-input-row"><input id="newsletter-email" type="email" autoComplete="email" {...register('email')} /><button className="button button-primary" type="submit" disabled={isSubmitting}>{copy.subscribe}</button></div>
      {errors.email && <p className="field-error" role="alert">{errors.email.message}</p>}
      <label className="checkbox-label"><input type="checkbox" {...register('consent')} /><span>{copy.consent}</span></label>
      {errors.consent && <p className="field-error" role="alert">{errors.consent.message}</p>}
      {result && <p className="form-success" role="status" aria-live="polite">{result}</p>}
    </form>
  </section>
}

export function BlogPage() {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getPhase4Content(locale).blog
  const common = getContent(locale).common
  const allBlogPosts = useAdminContent((state) => state.blogPosts)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | BlogCategory>('all')
  const [page, setPage] = useState(1)
  const pageSize = 4
  const normalizedQuery = query.trim().toLocaleLowerCase(locale)
  const matchingPosts = useMemo(() => allBlogPosts.filter((post) => {
    if (post.status !== 'published') return false
    const article = post.translations[locale] ?? post.translations.fr
    const matchesQuery = !normalizedQuery || `${article.title} ${article.excerpt} ${article.category}`.toLocaleLowerCase(locale).includes(normalizedQuery)
    const matchesCategory = category === 'all' || post.category === category
    return matchesQuery && matchesCategory
  }), [allBlogPosts, category, locale, normalizedQuery])
  const featuredPost = !normalizedQuery && category === 'all' ? matchingPosts[0] : undefined
  const listPosts = featuredPost ? matchingPosts.filter((post) => post.slug !== featuredPost.slug) : matchingPosts
  const pageCount = Math.max(1, Math.ceil(listPosts.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visiblePosts = listPosts.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  useEffect(() => { setPage(1) }, [category, normalizedQuery])

  const categoryOptions: { key: 'all' | BlogCategory; label: string }[] = [
    { key: 'all', label: copy.allCategories },
    { key: 'basics', label: getPhase4Content(locale).categories.basics },
    { key: 'vocabulary', label: getPhase4Content(locale).categories.vocabulary },
    { key: 'study', label: getPhase4Content(locale).categories.study },
  ]

  return <main className="public-page blog-page">
    <PageHero eyebrow={copy.kicker} title={copy.title} body={copy.intro} />
    {featuredPost && <section className="blog-featured content-width" aria-label={copy.featuredLabel}><p className="eyebrow">{copy.featuredLabel}</p><BlogPostCard post={featuredPost} featured /></section>}
    <section className="blog-listing content-width" aria-labelledby="blog-results-title">
      <div className="blog-toolbar">
        <SectionHeading title={copy.kicker} />
        <label className="blog-search"><span className="visually-hidden">{copy.searchLabel}</span><Search size={18} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.searchPlaceholder} /></label>
      </div>
      <div className="blog-filters" role="group" aria-label={copy.categoryLabel}>{categoryOptions.map((option) => <button key={option.key} type="button" aria-pressed={category === option.key} className={category === option.key ? 'is-active' : ''} onClick={() => setCategory(option.key)}>{option.label}</button>)}</div>
      <h2 id="blog-results-title" className="visually-hidden">{copy.kicker}</h2>
      {visiblePosts.length ? <div className="blog-grid">{visiblePosts.map((post) => <BlogPostCard key={post.slug} post={post} />)}</div> : <div className="blog-empty"><h3>{copy.noResults}</h3><p>{copy.noResultsBody}</p><button type="button" className="text-link" onClick={() => { setQuery(''); setCategory('all') }}>{common.discover}</button></div>}
      {pageCount > 1 && <nav className="blog-pagination" aria-label={`${copy.kicker} — ${copy.page}`}><button type="button" className="button button-outline" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}><ArrowLeft size={17} />{copy.previous}</button><span aria-live="polite">{copy.page} {currentPage} / {pageCount}</span><button type="button" className="button button-outline" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>{copy.next}<ArrowRight size={17} /></button></nav>}
    </section>
    <div className="content-width"><NewsletterSignup locale={locale} /></div>
  </main>
}
