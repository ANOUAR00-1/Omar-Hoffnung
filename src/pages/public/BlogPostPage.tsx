import { useState } from 'react'
import DOMPurify from 'dompurify'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Clock3, Check, Share2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getContent, type Locale } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { getLandingCopy } from '../../data/landingCopy'
import { useAdminContent } from '../../store/adminContent'
import { NotFoundPage } from './NotFoundPage'

export function BlogPostPage() {
  const { slug } = useParams()
  const { i18n } = useTranslation()
  const locale = (i18n.language.split('-')[0] || 'fr') as Locale
  const copy = getPhase4Content(locale).blog
  const common = getContent(locale).common
  const l = getLandingCopy(locale)
  const [copied, setCopied] = useState(false)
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

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // ignore clipboard error
    }
  }

  return (
    <div className="sw-landing">
      {/* ====================================================================
          ARTICLE HEADER
          ==================================================================== */}
      <article className="sw-page-hero" style={{ borderBottom: 'none' }}>
        <div className="sw-container sw-container--narrow">
          <Link
            to="/blog"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: 'var(--sw-font-body)',
              fontSize: '13px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--sw-ink)',
              textDecoration: 'none',
              marginBottom: '32px',
            }}
          >
            <ArrowLeft size={16} />
            <span>{copy.backToBlog || 'Retour aux articles'}</span>
          </Link>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              fontFamily: 'var(--sw-font-body)',
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: 'var(--sw-ink-mid)',
              marginBottom: '20px',
            }}
          >
            <span
              style={{
                background: 'rgba(255, 255, 255, 0.85)',
                border: '1px solid var(--sw-border)',
                padding: '4px 12px',
                borderRadius: '9999px',
                color: 'var(--sw-ink)',
              }}
            >
              {article.category}
            </span>
            <span>·</span>
            <time dateTime={post.publishedAt}>{date}</time>
            <span>·</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock3 size={14} />
              {post.readMinutes} min de lecture
            </span>
          </div>

          <h1
            style={{
              fontFamily: 'var(--sw-font-display)',
              fontSize: 'clamp(36px, 5vw, 68px)',
              fontWeight: 300,
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
              color: 'var(--sw-ink)',
              margin: '0 0 24px',
            }}
          >
            {article.title}
          </h1>

          <p
            style={{
              fontFamily: "'Fraunces', 'Noto Serif Arabic', Georgia, serif",
              fontStyle: 'italic',
              fontWeight: 300,
              fontSize: 'clamp(18px, 1.8vw, 24px)',
              lineHeight: 1.5,
              color: 'var(--sw-ink-mid)',
              margin: '0 0 40px',
            }}
          >
            « {article.excerpt} »
          </p>

          <div className="sw-page-hero__frame" style={{ margin: 0 }}>
            <img src={post.image} alt={article.title} loading="eager" />
          </div>
        </div>
      </article>

      {/* ====================================================================
          ARTICLE CONTENT
          ==================================================================== */}
      <section className="sw-section" style={{ background: 'var(--sw-bg)', paddingTop: 0 }}>
        <div className="sw-container sw-container--narrow">
          <div
            className="sw-article-body"
            style={{
              background: 'var(--sw-card-bg)',
              border: '1px solid var(--sw-border)',
              borderRadius: '24px',
              padding: 'clamp(28px, 5vw, 56px)',
            }}
          >
            <div
              className="sw-article-intro"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(article.intro) }}
              style={{
                fontFamily: 'var(--sw-font-body)',
                fontSize: '18px',
                lineHeight: 1.8,
                color: 'var(--sw-ink)',
                marginBottom: '40px',
              }}
            />

            {article.sections.map((sec) => (
              <div key={sec.heading} style={{ marginBottom: '48px' }}>
                <h2
                  style={{
                    fontFamily: 'var(--sw-font-display)',
                    fontSize: '28px',
                    fontWeight: 400,
                    letterSpacing: '-0.02em',
                    margin: '36px 0 16px',
                    color: 'var(--sw-ink)',
                  }}
                >
                  {sec.heading}
                </h2>

                {sec.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    style={{
                      fontFamily: 'var(--sw-font-body)',
                      fontSize: '16px',
                      lineHeight: 1.8,
                      color: 'var(--sw-ink-mid)',
                      margin: '0 0 18px',
                    }}
                  >
                    {p}
                  </p>
                ))}

                {sec.list && (
                  <ul
                    style={{
                      margin: '20px 0 28px',
                      paddingInlineStart: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      fontFamily: 'var(--sw-font-body)',
                      fontSize: '16px',
                      lineHeight: 1.7,
                      color: 'var(--sw-ink-mid)',
                    }}
                  >
                    {sec.list.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          {/* Social Share & Contact Strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
              flexWrap: 'wrap',
              marginTop: '56px',
              paddingTop: '28px',
              borderTop: '1px solid var(--sw-border)',
            }}
          >
            <button
              type="button"
              className="sw-btn--ghost"
              onClick={() => void copyLink()}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              {copied ? <Check size={16} /> : <Share2 size={16} />}
              <span>{copied ? 'Lien copié dans le presse-papier' : copy.copyLink || 'Partager l’article'}</span>
            </button>

            <Link to="/contact" className="sw-btn--primary">
              <span>{common.contact || 'Prendre rendez-vous'}</span>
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
          <div className="sw-container">
            <div className="sw-section-header">
              <span className="sw-section-header__tag">{l.blogPost.relatedTag}</span>
              <h2 className="sw-section-header__title">{copy.related || 'Articles sur le même thème'}</h2>
            </div>

            <div className="sw-blog-grid">
              {relatedPosts.map((item) => {
                const itemArticle = item.translations[locale] ?? item.translations.fr
                return (
                  <Link key={item.slug} to={`/blog/${item.slug}`} className="sw-blog-card">
                    <div className="sw-blog-card__img">
                      <img src={item.image} alt={itemArticle.title} loading="lazy" />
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
