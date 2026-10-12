import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, m } from 'motion/react'
import { Menu, X, Sun, Moon, GraduationCap, ArrowUp } from 'lucide-react'
import { i18n } from '../../i18n'
import { usePreferences } from '../../store/preferences'
import { classroomImages, getContent } from '../../data/content'
import { getPhase4Content } from '../../data/phase4'
import { useAdminContent } from '../../store/adminContent'
import { applyThemeSettings, useSiteSettings, type SeoRouteKey } from '../../store/siteSettings'

const languages = ['fr', 'en', 'ar'] as const
const seoRouteKeys: SeoRouteKey[] = ['/', '/about', '/courses', '/stories', '/team', '/testimonials', '/blog', '/contact']
export function SiteLayout() {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const { theme, toggleTheme } = usePreferences()
  const lang = i18n.language as typeof languages[number]
  const location = useLocation()
  const content = getContent(lang)
  const copy = content.common
  const phase4 = getPhase4Content(lang)
  const blogPosts = useAdminContent((state) => state.blogPosts)
  const general = useSiteSettings((state) => state.general)
  const themeSettings = useSiteSettings((state) => state.theme)
  const enabledLocales = useSiteSettings((state) => state.enabledLocales)
  const seo = useSiteSettings((state) => state.seo)
  const visibleLanguages = languages.filter((code) => enabledLocales.includes(code))
  useEffect(() => {
    applyThemeSettings(themeSettings)
  }, [themeSettings])
  useEffect(() => {
    // New page, top of page: instant so the transition never starts mid-scroll.
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname])
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.dataset.theme = theme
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
  }, [lang, theme, location.pathname, content, copy.notFound, phase4, blogPosts, general, seo])
  const nav = [['/', t('nav.home')], ['/courses', t('nav.courses')], ['/about', t('nav.about')], ['/stories', t('nav.stories')], ['/team', t('nav.team')], ['/testimonials', t('nav.testimonials')], ['/blog', t('nav.blog')], ['/contact', t('nav.contact')]]
  return <div className="site-shell">
    <a className="skip-link" href="#main">{copy.skip}</a>
    <header className="site-header"><div className="header-inner">
      <Link to="/" className="brand"><span className="brand-mark"><GraduationCap size={22} /></span><span><strong>OMARS</strong><small>HOFFNUNG</small></span></Link>
      <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label={t('nav.main')}>{nav.map(([to, label]) => <NavLink key={to} end={to === '/'} to={to} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}</nav>
      <div className="header-actions">
        <div className="language-switch" aria-label={copy.language}>{visibleLanguages.map((code) => <button key={code} type="button" className={lang === code ? 'active' : ''} aria-pressed={lang === code} onClick={() => void i18n.changeLanguage(code)}>{code.toUpperCase()}</button>)}</div>
        <button className="icon-button theme-button" aria-label={theme === 'light' ? copy.themeDark : copy.themeLight} onClick={toggleTheme}>{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button>
        <Link className="button button-primary header-cta" to="/contact">{t('header.cta')}</Link>
        <button className="icon-button menu-button" aria-label={menuOpen ? copy.menuClose : copy.menuOpen} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </div>
    </div></header>
    <div id="main" tabIndex={-1}>
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={location.pathname}
          data-motion-transition=""
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          <Outlet />
        </m.div>
      </AnimatePresence>
    </div>
    <footer className="site-footer"><div className="footer-inner"><Link to="/" className="brand footer-brand"><span className="brand-mark"><GraduationCap size={20} /></span><span><strong>OMARS</strong><small>HOFFNUNG</small></span></Link><p>{t('footer')}</p><span>© {new Date().getFullYear()} {general.siteName} · {general.city}</span></div></footer>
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
