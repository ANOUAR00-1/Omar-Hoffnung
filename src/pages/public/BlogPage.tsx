import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock3, Search, CheckCircle } from 'lucide-react'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { getContent, type Locale } from '../../data/content'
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
    <div style={{ background: 'var(--sw-card-bg)', border: '1px solid var(--sw-border)', padding: 'clamp(36px, 6vw, 64px)', marginTop: '64px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '48px', alignItems: 'center' }}>
        <div>
          <span className="sw-section-header__tag">{l.blog.newsTag}</span>
          <h2 style={{ fontFamily: 'var(--sw-font-display)', fontSize: '32px', fontWeight: 400, margin: '0 0 12px', color: 'var(--sw-ink)' }}>
            {copy.newsletterTitle}
          </h2>
          <p style={{ fontFamily: 'var(--sw-font-body)', fontSize: '15px', color: 'var(--sw-ink-mid)', margin: 0, lineHeight: 1.65 }}>
            {copy.newsletterBody}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              id="newsletter-email"
              type="email"
              placeholder={copy.emailLabel}
              className="sw-form-input"
              autoComplete="email"
              aria-label={copy.emailLabel}
              {...register('email')}
              style={{ flex: 1 }}
            />
            <button type="submit" className="sw-btn--primary" disabled={isSubmitting}>
              <span>{copy.subscribe}</span>
            </button>
          </div>
          {errors.email && <span className="sw-form-error">{errors.email.message}</span>}

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: 'var(--sw-ink-mid)', cursor: 'pointer' }}>
            <input type="checkbox" {...register('consent')} />
            <span>{copy.consent}</span>
          </label>
          {errors.consent && <span className="sw-form-error">{errors.consent.message}</span>}

          {result && (
            <div className="sw-form-success" style={{ margin: 0, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={16} />
              <span>{result}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}

export function BlogPage() {
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getPhase4Content(locale).blog
  const common = getContent(locale).common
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
    <div className="sw-landing">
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
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
              flexWrap: 'wrap',
              marginBottom: '48px',
              paddingBottom: '24px',
              borderBottom: '1px solid var(--sw-border)',
            }}
          >
            {/* Category Pills */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {categoryOptions.map((opt) => {
                const isActive = category === opt.key
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setCategory(opt.key)}
                    style={{
                      background: isActive ? 'var(--sw-ink)' : 'transparent',
                      color: isActive ? 'var(--sw-bg)' : 'var(--sw-ink)',
                      border: '1px solid var(--sw-ink)',
                      borderRadius: '9999px',
                      padding: '8px 18px',
                      fontFamily: 'var(--sw-font-body)',
                      fontSize: '12px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      cursor: 'pointer',
                      transition: 'all 150ms ease',
                    }}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>

            {/* Search Input */}
            <div style={{ position: 'relative', width: 'min(320px, 100%)' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  insetInlineStart: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--sw-ink-mid)',
                  pointerEvents: 'none',
                }}
              />
              <input
                id="blog-search"
                name="blog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="sw-form-input"
                style={{ paddingInlineStart: '40px', borderRadius: '9999px', background: 'var(--sw-card-bg)' }}
              />
            </div>
          </div>

          <h2 id="articles-heading" style={{ display: 'none' }}>
            Articles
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

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginTop: '24px',
                          paddingTop: '16px',
                          borderTop: '1px solid var(--sw-border)',
                          fontFamily: 'var(--sw-font-body)',
                          fontSize: '12px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                        }}
                      >
                        <span style={{ color: 'var(--sw-ink-mid)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Clock3 size={14} />
                          {post.readMinutes} min
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--sw-ink)' }}>
                          Lire l'article
                          <ArrowUpRight size={15} />
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                padding: '80px 24px',
                border: '1px solid var(--sw-border)',
                background: 'var(--sw-card-bg)',
              }}
            >
              <h3 style={{ fontFamily: 'var(--sw-font-display)', fontSize: '24px', margin: '0 0 12px' }}>
                {copy.noResults}
              </h3>
              <p style={{ fontFamily: 'var(--sw-font-body)', color: 'var(--sw-ink-mid)', margin: '0 0 24px' }}>
                {copy.noResultsBody}
              </p>
              <button
                type="button"
                className="sw-btn--primary"
                onClick={() => {
                  setQuery('')
                  setCategory('all')
                }}
              >
                <span>{common.discover || 'Réinitialiser la recherche'}</span>
              </button>
            </div>
          )}

          {/* Pagination */}
          {pageCount > 1 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                marginTop: '60px',
              }}
            >
              <button
                type="button"
                className="sw-btn--ghost"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
                style={{ padding: '10px 20px', opacity: currentPage <= 1 ? 0.4 : 1 }}
              >
                <ArrowLeft size={16} />
                <span>{copy.previous}</span>
              </button>

              <span
                style={{
                  fontFamily: 'var(--sw-font-body)',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                }}
              >
                {currentPage} / {pageCount}
              </span>

              <button
                type="button"
                className="sw-btn--ghost"
                disabled={currentPage >= pageCount}
                onClick={() => setPage(currentPage + 1)}
                style={{ padding: '10px 20px', opacity: currentPage >= pageCount ? 0.4 : 1 }}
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
