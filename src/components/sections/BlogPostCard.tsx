import { ArrowUpRight, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { m } from 'motion/react'
import { getPhase4Content, type BlogPost } from '../../data/phase4'
import type { Locale } from '../../data/content'
import { unsplashSrcSet } from '../../lib/images'
import { revealItemProps } from '../motion/Reveal'

export function BlogPostCard({ post, featured = false }: { post: BlogPost; featured?: boolean }) {
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getPhase4Content(locale).blog
  const article = post.translations[locale] ?? post.translations.fr
  const date = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(`${post.publishedAt}T12:00:00Z`))

  return <m.article className={`blog-card ${featured ? 'blog-card-featured' : ''}`} {...revealItemProps()}>
    <div className="blog-card-image"><img src={post.image} srcSet={unsplashSrcSet(post.image)} sizes="(max-width: 720px) 94vw, 480px" width="1200" height="800" alt={article.imageAlt || article.title} loading={featured ? 'eager' : 'lazy'} decoding="async" /></div>
    <div className="blog-card-copy">
      <div className="blog-card-meta"><span className="blog-category">{article.category}</span><time dateTime={post.publishedAt}>{date}</time></div>
      <h2><Link to={`/blog/${post.slug}`}>{article.title}</Link></h2>
      <p>{article.excerpt}</p>
      <div className="blog-card-footer"><span><Clock3 size={15} />{post.readMinutes} {copy.readMinutes}</span><Link to={`/blog/${post.slug}`} className="text-link" aria-label={`${copy.readArticle}: ${article.title}`}>{copy.readArticle}<ArrowUpRight size={16} /></Link></div>
    </div>
  </m.article>
}
