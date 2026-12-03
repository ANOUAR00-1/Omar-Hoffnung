import { useEffect, useMemo, useRef, useState } from 'react'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock3, Search } from 'lucide-react'
import { type BlogCategory } from '../../data/phase4'
import { useLandingCopy, useLandingImages } from '../../lib/landingResolver'
import { PageSections } from '../../components/layout/PageSections'
import { usePublicLocale } from '../../lib/usePublicLocale'
import { useAdminContent } from '../../store/adminContent'
import { TextEffect } from '@/components/core/text-effect'

export function BlogPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.blog, rootRef)
  const locale = usePublicLocale()
  const { l, p } = useLandingCopy(locale)
  const img = useLandingImages(locale)
  const copy = p.blog
  const allBlogPosts = useAdminContent((state) => state.blogPosts)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | BlogCategory>('all')
  const [page, setPage] = useState(1)
  const pageSize = 6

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
    { key: 'basics', label: p.categories.basics },
    { key: 'vocabulary', label: p.categories.vocabulary },
    { key: 'study', label: p.categories.study },
  ]

  const sectionNodes = {
    hero: (
      <section className="sw-page-hero" aria-labelledby="blog-hero-title">
        <div className="sw-container sw-page-hero__inner">
          <div className="sw-page-hero__copy">
            <div className="sw-page-hero__kicker">
              <span>{l.blog.heroKicker}</span>
            </div>

            <TextEffect
              per="word"
              as="h1"
              preset="slide"
              id="blog-hero-title"
              className="sw-page-hero__title"
            >
              {copy.title}
            </TextEffect>

            <p className="sw-page-hero__lead">{copy.intro}</p>

            <div className="sw-page-hero__actions">
              <Link to="/courses" className="sw-btn--primary">
                <span>{l.blog.heroPrimary}</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="sw-btn--ghost">
                <span>{l.blog.heroSecondary}</span>
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>

        {/* The photograph bleeds to the trailing edge and dissolves into paper ground */}
        <div className="sw-page-hero__photo" aria-hidden="true">
          <img src={img('img.blog.hero')} alt="" loading="eager" />
        </div>
      </section>
    ),
    articles: (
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
        </div>
      </section>
    ),
  }

  return (
    <div className="sw-landing" ref={rootRef}>
      <PageSections pageId="blog" sections={sectionNodes} />
    </div>
  )
}
