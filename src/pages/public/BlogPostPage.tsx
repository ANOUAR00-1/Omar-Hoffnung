import { useState } from 'react'
import DOMPurify from 'dompurify'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Clock3, Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getContent, type Locale } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { useAdminContent } from '../../store/adminContent'
import { BlogPostCard } from '../../components/sections/BlogPostCard'
import { PageHero } from '../../components/sections/PublicSections'
import { NotFoundPage } from './NotFoundPage'

export function BlogPostPage() {
  const { slug } = useParams()
  const { i18n } = useTranslation()
  const locale = i18n.language.split('-')[0] as Locale
  const copy = getPhase4Content(locale).blog
  const common = getContent(locale).common
  const [shareStatus, setShareStatus] = useState('')
  const allPosts = useAdminContent((state) => state.blogPosts)
  const post = allPosts.find((item) => item.slug === slug && item.status === 'published')

  if (!post) return <NotFoundPage />
  const article = post.translations[locale] ?? post.translations.fr
  const date = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(`${post.publishedAt}T12:00:00Z`))
  const relatedPosts = allPosts.filter((item) => item.status === 'published' && item.slug !== post.slug && item.category === post.category).slice(0, 3)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setShareStatus(copy.linkCopied)
    } catch {
      setShareStatus(copy.linkCopyFailed)
    }
  }

  return <main className="public-page blog-article-page">
    <PageHero eyebrow={article.category} title={article.title} body={article.excerpt} image={post.image} imageAlt={article.imageAlt || article.title} />
    <div className="article-meta content-width"><Link to="/blog" className="text-link"><ArrowLeft size={16} />{copy.backToBlog}</Link><span>{copy.author}</span><time dateTime={post.publishedAt}>{date}</time><span><Clock3 size={15} />{post.readMinutes} {copy.readMinutes}</span></div>
    <article className="blog-article-content"><div className="article-intro" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(article.intro) }} />{article.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{section.list && <ul>{section.list.map((item) => <li key={item}>{item}</li>)}</ul>}</section>)}
      <div className="article-share"><button className="button button-outline" type="button" onClick={() => void copyLink()}><Copy size={16} />{copy.copyLink}</button>{shareStatus && <span role="status" aria-live="polite">{shareStatus}</span>}<Link className="text-link" to="/contact">{common.contact}<ArrowUpRight size={16} /></Link></div>
    </article>
    {relatedPosts.length > 0 && <section className="related-posts content-width"><div className="related-heading"><h2>{copy.related}</h2><Link to="/blog" className="text-link">{copy.backToBlog}<ArrowUpRight size={16} /></Link></div><div className="blog-grid">{relatedPosts.map((item) => <BlogPostCard key={item.slug} post={item} />)}</div></section>}
  </main>
}
