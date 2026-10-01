import { useRef, useState } from 'react'
import { pageBeats, usePageBeats } from '../../lib/pageBeats'
import DOMPurify from 'dompurify'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Clock3, Check, Share2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getContent, type Locale } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { useAdminContent } from '../../store/adminContent'
import { NotFoundPage } from './NotFoundPage'

export function BlogPostPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  usePageBeats(pageBeats.post, rootRef)
  const { slug } = useParams()
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getPhase4Content(locale).blog
  const common = getContent(locale).common
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const allPosts = useAdminContent((state) => state.blogPosts)
  const post = allPosts.find((item) => item.slug === slug && item.status === 'published')

  if (!post) return <NotFoundPage />
  const article = post.translations[locale] ?? post.translations.fr
  const date = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${post.publishedAt}T12:00:00Z`))
  const relatedPosts = allPosts
    .filter((item) => item.status === 'published' && item.slug !== post.slug && item.category === post.category)
    .slice(0, 3)
  const shareLabel =
    shareState === 'copied' ? copy.linkCopied : shareState === 'failed' ? copy.linkCopyFailed : copy.copyLink

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setShareState('copied')
    } catch {
      setShareState('failed')
    }
    setTimeout(() => setShareState('idle'), 2500)
  }

  return (
    <div className="sw-landing" ref={rootRef}>
      {/* ====================================================================
          ARTICLE HEADER
          ==================================================================== */}
      <article className="sw-page-hero sw-article-hero">
        <div className="sw-container sw-container--narrow">
          <Link to="/blog" className="sw-article-back">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{copy.backToBlog}</span>
          </Link>

          <div className="sw-article-meta">
            <span className="sw-article-category">{article.category}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.publishedAt}>{date}</time>
            <span aria-hidden="true">·</span>
            <span className="sw-article-meta__item">
              <Clock3 size={14} aria-hidden="true" />
              {post.readMinutes} {copy.readMinutes}
            </span>
          </div>

          <h1 className="sw-article-title">{article.title}</h1>

          <p className="sw-article-excerpt">{article.excerpt}</p>

          <div className="sw-page-hero__frame">
            <img src={post.image} alt={article.imageAlt || article.title} loading="eager" />
          </div>
        </div>
      </article>

      {/* ====================================================================
          ARTICLE CONTENT
          ==================================================================== */}
      <section className="sw-section sw-article-content">
        <div className="sw-container sw-container--narrow">
          <div className="sw-article-card sw-article-body">
            <div
              className="sw-article-intro"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(article.intro) }}
            />

            {article.sections.map((sec) => (
              <div key={sec.heading} className="sw-article-section">
                <h2>{sec.heading}</h2>

                {sec.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}

                {sec.list && (
                  <ul>
                    {sec.list.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="sw-article-share">
            <button
              type="button"
              className="sw-btn--ghost"
              onClick={() => void copyLink()}
              aria-live="polite"
            >
              {shareState === 'copied' ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Share2 size={16} aria-hidden="true" />
              )}
              <span>{shareLabel}</span>
            </button>

            <Link to="/contact" className="sw-btn--primary">
              <span>{common.contact}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ====================================================================
          RELATED ARTICLES
          ==================================================================== */}
      {relatedPosts.length > 0 && (
        <section className="sw-section">
          <div className="sw-container sw-container--narrow">
            <div className="sw-section-header">
              <span className="sw-section-header__tag">{article.category}</span>
              <h2 className="sw-section-header__title">{copy.related}</h2>
            </div>

            <div className="sw-blog-grid sw-related-grid">
              {relatedPosts.map((item) => {
                const itemArticle = item.translations[locale] ?? item.translations.fr
                return (
                  <Link key={item.slug} to={`/blog/${item.slug}`} className="sw-blog-card">
                    <div className="sw-blog-card__img">
                      <img src={item.image} alt={itemArticle.imageAlt || itemArticle.title} loading="lazy" />
                    </div>
                    <div className="sw-blog-card__body">
                      <h3 className="sw-blog-card__title">{itemArticle.title}</h3>
                      <p className="sw-blog-card__excerpt">{itemArticle.excerpt}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
