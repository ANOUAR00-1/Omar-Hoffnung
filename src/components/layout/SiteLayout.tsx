import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, m } from 'motion/react'
import { ArrowUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { classroomImages, getContent } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { useAdminContent } from '../../store/adminContent'
import { applyThemeSettings, useSiteSettings, type SeoRouteKey } from '../../store/siteSettings'
import { loadPublicContentOnce } from '../../lib/contentClient'
import { getScrollRuntime, mountScrollRuntime } from '../../lib/scrollRuntime'
import { mountShellBeats } from '../../lib/siteBeats'
import { SwissNav } from './SwissNav'
import { SwissFooter } from './SwissFooter'

const languages = ['fr', 'en', 'ar'] as const
const seoRouteKeys: SeoRouteKey[] = ['/', '/about', '/courses', '/stories', '/team', '/testimonials', '/blog', '/contact']
export function SiteLayout() {
  const [showBackToTop, setShowBackToTop] = useState(false)
  const shellRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  // Subscribing to i18n here is what makes the effect below re-run on a language
  // switch. Reading the module-level instance without subscribing left
  // <html lang/dir>, the title and the social meta tags on the first language.
  const { i18n } = useTranslation()
  const lang = ((i18n.language || 'fr').split('-')[0] || 'fr') as typeof languages[number]
  const location = useLocation()
  const content = getContent(lang)
  const copy = content.common
  const phase4 = getPhase4Content(lang)
  const blogPosts = useAdminContent((state) => state.blogPosts)
  const general = useSiteSettings((state) => state.general)
  const themeSettings = useSiteSettings((state) => state.theme)
  const seo = useSiteSettings((state) => state.seo)
  useEffect(() => {
    applyThemeSettings(themeSettings)
  }, [themeSettings])
  useEffect(() => {
    // Published content from the server, once. When there is no server the
    // request fails quietly and the authored copy in source is what renders.
    void loadPublicContentOnce()
  }, [])
  useEffect(() => {
    // New page, top of page: instant so the transition never starts mid-scroll.
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname])
  useEffect(() => {
    // One smooth-scroll runtime and one conductor for the whole public site.
    const stopRuntime = mountScrollRuntime(shellRef.current)
    const stopBeats = mountShellBeats()
    return () => {
      stopBeats()
      stopRuntime()
    }
  }, [])
  useEffect(() => {
    // The route mounts twice: the shell renders first, then the lazy page lands
    // inside it and the document grows. Re-measure the conductor and every beat
    // after each burst of DOM, or the scroll ranges stay sized to an empty page.
    const main = mainRef.current
    if (!main) return
    let timer = 0
    const observer = new MutationObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => getScrollRuntime()?.refresh(), 140)
    })
    observer.observe(main, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [])
  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 600)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    const pathname = location.pathname.replace(/\/+$/, '') || '/'
    const blogSlug = pathname.startsWith('/blog/') ? pathname.slice('/blog/'.length) : undefined
    const blogPost = blogPosts.find((item) => item.slug === blogSlug && item.status === 'published')
    const blogArticle = blogPost?.translations[lang] ?? blogPost?.translations.fr
    const routeMetadata = {
      '/': { title: lang === 'ar' ? 'تعلم الألمانية في أكادير' : lang === 'en' ? 'Learn German in Agadir' : 'Apprenez l’allemand à Agadir', description: content.home.body },
      '/about': { title: content.about.title, description: content.about.body },
      '/courses': { title: content.courses.title, description: content.courses.body },
      '/stories': { title: content.stories.title, description: content.stories.body },
      '/team': { title: content.team.title, description: content.team.body },
      '/testimonials': { title: content.testimonials.title, description: content.testimonials.body },
      '/blog': { title: phase4.blog.title, description: phase4.blog.intro },
      '/contact': { title: content.contact.title, description: content.contact.body },
    }[pathname]
    const metadata = routeMetadata ?? (blogArticle
      ? { title: blogArticle.title, description: blogArticle.excerpt }
      : { title: copy.notFound, description: content.home.body })
    const routeKey = (seoRouteKeys as string[]).includes(pathname) ? (pathname as SeoRouteKey) : null
    const title = routeKey && seo[routeKey].title.trim() ? seo[routeKey].title : metadata.title
    const description = routeKey && seo[routeKey].description.trim() ? seo[routeKey].description : metadata.description
    const fullTitle = `${title} | ${seo.defaultTitle.trim() || general.siteName}`
    document.title = fullTitle
    const setMeta = (key: string, content: string, attr: 'name' | 'property') => {
      const selector = attr === 'name' ? `meta[name="${key}"]` : `meta[property="${key}"]`
      const tag = document.head.querySelector(selector)
      if (tag) tag.setAttribute('content', content)
      else {
        const node = document.createElement('meta')
        node.setAttribute(attr, key)
        node.setAttribute('content', content)
        document.head.appendChild(node)
      }
    }
    setMeta('description', description, 'name')
    setMeta('og:title', fullTitle, 'property')
    setMeta('og:description', description, 'property')
    const canonicalUrl = `${window.location.origin}${pathname}`
    const socialImage = blogPost?.image ?? classroomImages.classroom
    setMeta('og:url', canonicalUrl, 'property')
    setMeta('og:locale', `${lang}_MA`, 'property')
    setMeta('og:image', socialImage, 'property')
    setMeta('og:image:alt', blogArticle?.imageAlt || content.common.classroomAlt, 'property')
    setMeta('twitter:title', fullTitle, 'name')
    setMeta('twitter:description', description, 'name')
    setMeta('twitter:image', socialImage, 'name')
    let canonicalTag = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonicalTag) {
      canonicalTag = document.createElement('link')
      canonicalTag.rel = 'canonical'
      document.head.appendChild(canonicalTag)
    }
    canonicalTag.href = canonicalUrl
    const organizationSchema = {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      '@id': `${window.location.origin}/#organization`,
      name: general.siteName,
      url: window.location.origin,
      description: content.about.body,
      telephone: general.phoneHref.replace(/^tel:/i, ''),
      address: {
        '@type': 'PostalAddress',
        streetAddress: general.address.fr,
        addressLocality: general.city,
        addressCountry: 'MA',
      },
      sameAs: [general.instagramUrl],
    }
    let schemaTag = document.getElementById('site-organization-schema')
    if (!schemaTag) {
      schemaTag = document.createElement('script')
      schemaTag.id = 'site-organization-schema'
      schemaTag.setAttribute('type', 'application/ld+json')
      document.head.appendChild(schemaTag)
    }
    schemaTag.textContent = JSON.stringify(organizationSchema)
    const keywordsTag = document.querySelector('meta[name="keywords"]')
    if (seo.keywords.trim()) {
      if (keywordsTag) keywordsTag.setAttribute('content', seo.keywords)
      else {
        const tag = document.createElement('meta')
        tag.setAttribute('name', 'keywords')
        tag.setAttribute('content', seo.keywords)
        document.head.appendChild(tag)
      }
    } else keywordsTag?.remove()
    localStorage.setItem('oh-language', lang)
  }, [lang, location.pathname, content, copy.notFound, phase4, blogPosts, general, seo])

  return <div className="site-shell sw-site-shell" ref={shellRef}>
    <a className="skip-link" href="#main">{copy.skip}</a>
    {/* The conductor: one gold rail whose fill is the site's scroll progress. */}
    <div className="sw-spine" aria-hidden="true">
      <span className="sw-spine__fill" />
    </div>
    <SwissNav />
    <div id="main" tabIndex={-1} ref={mainRef}>
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={location.pathname}
          data-motion-transition=""
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <Outlet />
        </m.div>
      </AnimatePresence>
    </div>
    <SwissFooter />
    <AnimatePresence>
      {showBackToTop && (
        <m.button
          type="button"
          className="back-to-top"
          data-motion-transition=""
          aria-label={copy.backToTop}
          title={copy.backToTop}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={18} />
        </m.button>
      )}
    </AnimatePresence>
  </div>
}
