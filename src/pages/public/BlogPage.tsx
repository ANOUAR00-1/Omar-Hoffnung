import { useEffect, useMemo, useRef, useState } from 'react'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock3, Search, CheckCircle } from 'lucide-react'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { type Locale } from '../../data/content'
import { getPhase4Content, type BlogCategory } from '../../data/phase4'
import { getLandingCopy } from '../../data/landingCopy'
import { useAdminContent } from '../../store/adminContent'
import { useSubmissions } from '../../store/submissions'

type NewsletterValues = { email: string; consent: boolean }

function SwissNewsletter({ locale }: { locale: Locale }) {
  const copy = getPhase4Content(locale).blog
  const l = getLandingCopy(locale)
  const saveSubscriber = useSubmissions((state) => state.subscribe)
  const [result, setResult] = useState('')

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().trim().min(1, copy.requiredEmail).email(copy.invalidEmail),
        consent: z.boolean().refine(Boolean, copy.consentError),
      }),
    [copy.consentError, copy.invalidEmail, copy.requiredEmail]
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', consent: false },
  })

  const onSubmit = (values: NewsletterValues) => {
    const added = saveSubscriber(values.email)
    setResult(added ? copy.newsletterSuccess : copy.newsletterDuplicate)
    reset()
  }

  return (
    <div className="sw-newsletter">
      <div className="sw-newsletter__grid">
        <div>
          <span className="sw-section-header__tag">{l.blog.newsTag}</span>
          <h2 className="sw-newsletter__title">{copy.newsletterTitle}</h2>
          <p className="sw-newsletter__body">{copy.newsletterBody}</p>
        </div>

        <form className="sw-newsletter__form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="sw-newsletter__row">
            <input
              id="newsletter-email"
              type="email"
              placeholder={copy.emailLabel}
              className="sw-form-input"
              autoComplete="email"
              aria-label={copy.emailLabel}
              {...register('email')}
            />
            <button type="submit" className="sw-btn--primary" disabled={isSubmitting}>
              <span>{copy.subscribe}</span>
            </button>
          </div>
          {errors.email && <span className="sw-form-error">{errors.email.message}</span>}

          <label className="sw-newsletter__consent">
            <input type="checkbox" {...register('consent')} />
            <span>{copy.consent}</span>
          </label>
          {errors.consent && <span className="sw-form-error">{errors.consent.message}</span>}

          {result && (
            <div className="sw-form-success" role="status" aria-live="polite">
              <CheckCircle size={16} aria-hidden="true" />
              <span>{result}</span>
            </div>
          )}
          <p className="sw-newsletter__demo">{copy.newsletterDemo}</p>
        </form>
      </div>
    </div>
  )
}

export function BlogPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.blog, rootRef)
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getPhase4Content(locale).blog
  const allBlogPosts = useAdminContent((state) => state.blogPosts)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | BlogCategory>('all')
  const [page, setPage] = useState(1)
  const pageSize = 6
  const l = getLandingCopy(locale)

  const normalizedQuery = query.trim().toLocaleLowerCase(locale)
  const matchingPosts = useMemo(
    () =>
      allBlogPosts.filter((post) => {
        if (post.status !== 'published') return false
        const article = post.translations[locale] ?? post.translations.fr
        const matchesQuery =
          !normalizedQuery ||
          `${article.title} ${article.excerpt} ${article.category}`
            .toLocaleLowerCase(locale)
            .includes(normalizedQuery)
        const matchesCategory = category === 'all' || post.category === category
        return matchesQuery && matchesCategory
      }),
    [allBlogPosts, category, locale, normalizedQuery]
  )

  const pageCount = Math.max(1, Math.ceil(matchingPosts.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visiblePosts = matchingPosts.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  useEffect(() => {
    setPage(1)
  }, [category, normalizedQuery])

  const categoryOptions: { key: 'all' | BlogCategory; label: string }[] = [
    { key: 'all', label: copy.allCategories },
    { key: 'basics', label: getPhase4Content(locale).categories.basics },
    { key: 'vocabulary', label: getPhase4Content(locale).categories.vocabulary },
    { key: 'study', label: getPhase4Content(locale).categories.study },
  ]

  return (
    <div className="sw-landing" ref={rootRef}>
      {/* ====================================================================
          PAGE HERO
          ==================================================================== */}
      <section className="sw-page-hero" aria-labelledby="blog-hero-title">
        <div className="sw-container">
          <div className="sw-page-hero__kicker">
            <span>{l.blog.heroKicker}</span>
          </div>

          <h1 id="blog-hero-title" className="sw-page-hero__title">
            {copy.title}
          </h1>

          <p className="sw-page-hero__lead">
            {copy.intro}
          </p>
        </div>
      </section>

      {/* ====================================================================
          TOOLBAR & ARTICLES GRID
          ==================================================================== */}
      <section className="sw-section" aria-labelledby="articles-heading">
        <div className="sw-container">
          {/* Toolbar: Search & Category Pills */}
          <div className="sw-blog-toolbar">
            <div className="sw-blog-filters">
              {categoryOptions.map((opt) => {
                const isActive = category === opt.key
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setCategory(opt.key)}
                    className={isActive ? 'sw-blog-filter is-active' : 'sw-blog-filter'}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>

            <div className="sw-blog-search">
              <Search size={16} aria-hidden="true" />
              <input
                id="blog-search"
                name="blog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="sw-form-input"
              />
            </div>
          </div>

          <h2 id="articles-heading" className="visually-hidden">
            {copy.articlesTitle}
          </h2>

          {visiblePosts.length > 0 ? (
            <div className="sw-blog-grid">
              {visiblePosts.map((post) => {
                const article = post.translations[locale] ?? post.translations.fr
                const date = new Intl.DateTimeFormat(locale, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                }).format(new Date(`${post.publishedAt}T12:00:00Z`))

                return (
                  <Link
                    key={post.slug}
                    to={`/blog/${post.slug}`}
                    className="sw-blog-card"
                  >
                    <div className="sw-blog-card__img">
                      <img src={post.image} alt={article.title} loading="lazy" />
                    </div>
                    <div className="sw-blog-card__body">
                      <div className="sw-blog-card__meta">
                        <span>{article.category}</span>
                        <span>·</span>
                        <time dateTime={post.publishedAt}>{date}</time>
                      </div>

                      <h3 className="sw-blog-card__title">{article.title}</h3>
                      <p className="sw-blog-card__excerpt">{article.excerpt}</p>

                      <div className="sw-blog-card__footer">
                        <span className="sw-blog-card__read">
                          <Clock3 size={14} aria-hidden="true" />
                          {post.readMinutes} {copy.readMinutes}
                        </span>
                        <span className="sw-blog-card__more">
                          {copy.readArticle}
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="sw-blog-empty">
              <h3>{copy.noResults}</h3>
              <p>{copy.noResultsBody}</p>
              <button
                type="button"
                className="sw-btn--primary"
                onClick={() => {
                  setQuery('')
                  setCategory('all')
                }}
              >
                <span>{copy.resetSearch}</span>
              </button>
            </div>
          )}

          {/* Pagination */}
          {pageCount > 1 && (
            <div className="sw-blog-pagination">
              <button
                type="button"
                className="sw-btn--ghost"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <ArrowLeft size={16} />
                <span>{copy.previous}</span>
              </button>

              <span className="sw-blog-count">
                {currentPage} / {pageCount}
              </span>

              <button
                type="button"
                className="sw-btn--ghost"
                disabled={currentPage >= pageCount}
                onClick={() => setPage(currentPage + 1)}
              >
                <span>{copy.next}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}

          {/* Newsletter Section */}
          <SwissNewsletter locale={locale} />
        </div>
      </section>
    </div>
  )
}
