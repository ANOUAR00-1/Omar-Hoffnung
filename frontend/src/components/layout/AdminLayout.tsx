import { useEffect, useRef, useState, useMemo } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpenText,
  ChartNoAxesCombined,
  ChevronDown,
  CornerDownLeft,
  ExternalLink,
  FileText,
  GraduationCap,
  Home,
  Image as ImageIcon,
  Images,
  Info,
  LayoutTemplate,
  LogOut,
  Mail,
  Search,
  Settings,
  Star,
  UploadCloud,
  UsersRound,
  Video,
} from 'lucide-react'
import { getAdminCopy } from '../../data/adminCopy'
import { type PageId } from '../../data/pageRegistry'
import { type Locale } from '../../data/content'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { useAdminSession } from '../../store/adminSession'
import { PublishBar, usePendingCount, usePublish } from '../admin/AdminPublish'

type NavItem = {
  to: string
  label: string
  icon: typeof ChartNoAxesCombined
  end?: boolean
  badge?: string
  isAttention?: boolean
  matchPaths?: string[]
}

type PublicPageSubItem = {
  to: string
  label: string
  matchDefault?: boolean
}

type PublicPageBranch = {
  pageId: PageId
  route: string
  icon: typeof Home
  subpages: [PublicPageSubItem, PublicPageSubItem]
}

const SUBPAGE_LABELS: Record<Locale, Record<string, [string, string]>> = {
  en: {
    home: ['Home copy', 'Video Testimonials'],
    about: ['Hero Background', 'Our Story'],
    courses: ['Hero Photo', 'Course Catalog'],
    stories: ['Page Photos', 'Stories List'],
    team: ['Hero Photo', 'Team Members'],
    testimonials: ['Hero & Video Cards', 'Written Reviews'],
    blog: ['Hero Photo', 'Blog Posts'],
    contact: ['Hero & Info Cards', 'Direct contact & FAQ'],
  },
  fr: {
    home: ['Textes de l’accueil', 'Témoignages vidéo'],
    about: ['Image d’en-tête', 'Notre histoire'],
    courses: ['Photo d’en-tête', 'Catalogue de cours'],
    stories: ['Photos de la page', 'Liste des parcours'],
    team: ['Photo d’en-tête', 'Membres de l’équipe'],
    testimonials: ['Héro & Vidéos', 'Avis écrits'],
    blog: ['Photo d’en-tête', 'Articles du blog'],
    contact: ['En-tête & Infos', 'Contact direct & FAQ'],
  },
  ar: {
    home: ['نصوص الرئيسية', 'شهادات الفيديو'],
    about: ['خلفية الواجهة', 'قصتنا'],
    courses: ['صورة الواجهة', 'قائمة الدورات'],
    stories: ['صور الصفحة', 'قائمة المسارات'],
    team: ['صورة الواجهة', 'أعضاء الفريق'],
    testimonials: ['الواجهة والفيديو', 'الآراء المكتوبة'],
    blog: ['صورة الواجهة', 'مقالات المدونة'],
    contact: ['الواجهة والمعلومات', 'التواصل المباشر والأسئلة'],
  },
}

const ADVANCED_KEY = 'oh-admin-advanced-open'

function getSidebarLocale(language: string): Locale {
  const short = language.split('-')[0] as Locale
  return short === 'fr' || short === 'en' || short === 'ar' ? short : 'en'
}

function readAdvancedOpen(): boolean {
  try {
    return localStorage.getItem(ADVANCED_KEY) === 'true'
  } catch {
    return false
  }
}

function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)
}

export function AdminLayout() {
  const locale = useAdminLocaleValue()
  const copy = getAdminCopy(locale)
  const uiLocale = getSidebarLocale(locale)
  const email = useAdminSession((state) => state.email)
  const mode = useAdminSession((state) => state.mode)
  const signOut = useAdminSession((state) => state.signOut)
  const location = useLocation()
  const navigate = useNavigate()
  const railRef = useRef<HTMLElement>(null)
  const searchWrapRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [globalSearch, setGlobalSearch] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [activeJumpIdx, setActiveJumpIdx] = useState(0)
  const [advancedOpen, setAdvancedOpen] = useState(readAdvancedOpen)
  const pendingCount = usePendingCount()
  const { busy: publishing, result: publishResult, publish } = usePublish()

  const shortcutHint = useMemo(() => (isMacPlatform() ? '⌘K' : 'Ctrl K'), [])

  useEffect(() => {
    try {
      localStorage.setItem(ADVANCED_KEY, String(advancedOpen))
    } catch {
      // Private mode: the toggle simply does not persist.
    }
  }, [advancedOpen])

  // Any route that lives under "Advanced content" keeps that group expanded,
  // so a deep link never lands on a screen whose menu entry is hidden.
  const inAdvanced = useMemo(() => {
    const path = location.pathname
    return (
      path === '/admin/pages' ||
      path.startsWith('/admin/pages/') ||
      path === '/admin/media' ||
      path === '/admin/settings'
    )
  }, [location.pathname])

  useEffect(() => {
    if (inAdvanced) setAdvancedOpen(true)
  }, [inAdvanced])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
        setSearchFocused(true)
      } else if (e.key === 'Escape') {
        setSearchFocused(false)
        searchInputRef.current?.blur()
      }
    }
    const handleOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    document.addEventListener('mousedown', handleOutside)
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.removeEventListener('mousedown', handleOutside)
    }
  }, [])

  useEffect(() => {
    setSearchFocused(false)
    setGlobalSearch('')
  }, [location.pathname, location.search])

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    if (!window.matchMedia('(max-width: 900px)').matches) return
    rail.querySelector('[aria-current="page"], a.active')?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
    })
  }, [locale, location.pathname, location.search, advancedOpen])

  // 8 Public Pages — each parent opens the full page editor; subpages jump to a section.
  const publicPages: PublicPageBranch[] = useMemo(() => {
    const labels = SUBPAGE_LABELS[uiLocale]
    return [
      {
        pageId: 'home',
        route: '/',
        icon: Home,
        subpages: [
          { to: '/admin/pages/home', label: labels.home[0], matchDefault: true },
          { to: '/admin/pages/home?section=video-testimonials', label: labels.home[1] },
        ],
      },
      {
        pageId: 'about',
        route: '/about',
        icon: Info,
        subpages: [
          { to: '/admin/pages/about?section=hero', label: labels.about[0], matchDefault: true },
          { to: '/admin/pages/about?section=story', label: labels.about[1] },
        ],
      },
      {
        pageId: 'courses',
        route: '/courses',
        icon: GraduationCap,
        subpages: [
          { to: '/admin/pages/courses?section=hero', label: labels.courses[0], matchDefault: true },
          { to: '/admin/courses', label: labels.courses[1] },
        ],
      },
      {
        pageId: 'stories',
        route: '/stories',
        icon: BookOpenText,
        subpages: [
          { to: '/admin/pages/stories?tab=photos', label: labels.stories[0], matchDefault: true },
          { to: '/admin/stories', label: labels.stories[1] },
        ],
      },
      {
        pageId: 'team',
        route: '/team',
        icon: UsersRound,
        subpages: [
          { to: '/admin/pages/team?section=hero', label: labels.team[0], matchDefault: true },
          { to: '/admin/team', label: labels.team[1] },
        ],
      },
      {
        pageId: 'testimonials',
        route: '/testimonials',
        icon: Star,
        subpages: [
          { to: '/admin/pages/testimonials?tab=media', label: labels.testimonials[0], matchDefault: true },
          { to: '/admin/testimonials', label: labels.testimonials[1] },
        ],
      },
      {
        pageId: 'blog',
        route: '/blog',
        icon: FileText,
        subpages: [
          { to: '/admin/pages/blog?section=hero', label: labels.blog[0], matchDefault: true },
          { to: '/admin/blog', label: labels.blog[1] },
        ],
      },
      {
        pageId: 'contact',
        route: '/contact',
        icon: Mail,
        subpages: [
          { to: '/admin/pages/contact?section=hero', label: labels.contact[0], matchDefault: true },
          { to: '/admin/pages/contact?section=direct', label: labels.contact[1] },
        ],
      },
    ]
  }, [uiLocale])

  const isSubpageActive = (sub: PublicPageSubItem, pageId: PageId) => {
    const [targetPath, targetQuery = ''] = sub.to.split('?')
    const currentSearch = location.search.startsWith('?') ? location.search.slice(1) : location.search

    if (location.pathname !== targetPath) return false
    if (targetQuery) {
      if (currentSearch === targetQuery) return true
      if (sub.matchDefault && currentSearch === '' && location.pathname === `/admin/pages/${pageId}`) {
        return true
      }
      return false
    }
    return currentSearch === ''
  }

  const isLinkActive = (item: NavItem) => {
    const [targetPath, targetQuery = ''] = item.to.split('?')
    const currentSearch = location.search.startsWith('?') ? location.search.slice(1) : location.search
    if (targetQuery) {
      return location.pathname === targetPath && currentSearch === targetQuery
    }
    if (item.end) return location.pathname === targetPath
    const paths = item.matchPaths ?? [targetPath]
    return paths.some((path) => location.pathname === path || location.pathname.startsWith(`${path}/`))
  }

  // The tasks a teacher actually comes here to do.
  const taskItems: NavItem[] = [
    { to: '/admin', label: copy.dashboard, icon: ChartNoAxesCombined, end: true },
    {
      to: '/admin/pages/home?tab=photos',
      label: copy.console.photosNav,
      icon: ImageIcon,
      matchPaths: ['/admin/pages/home'],
    },
    {
      to: '/admin/stories',
      label: copy.console.taskStories,
      icon: BookOpenText,
      // The stories page editor (/admin/pages/stories) belongs to this task too.
      matchPaths: ['/admin/stories', '/admin/pages/stories'],
    },
    {
      to: '/admin/pages/home?section=video-testimonials',
      label: copy.console.taskVideos,
      icon: Video,
    },
  ]

  const siteItems: NavItem[] = [
    { to: '/admin/media', label: copy.media, icon: Images },
    { to: '/admin/settings', label: copy.settings, icon: Settings },
  ]

  const quickJumpTargets = useMemo(() => {
    const items: { to: string; group: string; label: string; route?: string; icon: typeof Home }[] = [
      { to: '/admin', group: copy.console.jumpOverview, label: copy.dashboard, icon: ChartNoAxesCombined },
      { to: '/admin/pages/home?tab=photos', group: copy.console.groupTasks, label: copy.photos.title, icon: ImageIcon },
      { to: '/admin/stories', group: copy.console.groupTasks, label: copy.console.taskStories, icon: BookOpenText },
      { to: '/admin/pages/home?section=video-testimonials', group: copy.console.groupTasks, label: copy.console.taskVideos, icon: Video },
      { to: '/admin/pages', group: copy.console.groupAdvanced, label: copy.pages.title, icon: LayoutTemplate },
    ]
    for (const branch of publicPages) {
      const pageName = copy.pages.names[branch.pageId] ?? branch.pageId
      for (const sub of branch.subpages) {
        items.push({
          to: sub.to,
          group: pageName,
          label: sub.label,
          route: branch.route,
          icon: branch.icon,
        })
      }
    }
    items.push(
      { to: '/admin/media', group: copy.console.groupSite, label: copy.media, icon: Images },
      { to: '/admin/settings', group: copy.console.groupSite, label: copy.settings, icon: Settings },
    )
    return items
  }, [publicPages, copy])

  const filteredJumpTargets = useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    if (!q) return quickJumpTargets.slice(0, 8)
    return quickJumpTargets
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          (item.route && item.route.toLowerCase().includes(q)),
      )
      .slice(0, 8)
  }, [quickJumpTargets, globalSearch])

  const breadcrumb = useMemo(() => {
    const path = location.pathname
    const search = location.search
    const pageNames = copy.pages.names
    if (path === '/admin') return { section: copy.console.groupTasks, current: copy.dashboard }
    if (path === '/admin/pages') return { section: copy.console.groupAdvanced, current: copy.pages.title }
    if (path === '/admin/pages/home' && search.startsWith('?tab=photos')) {
      return { section: pageNames.home, current: copy.photos.title }
    }
    if (path === '/admin/pages/home' && search.startsWith('?section=video-testimonials')) {
      return { section: pageNames.home, current: copy.console.taskVideos }
    }
    if (path === '/admin/stories') return { section: copy.console.groupTasks, current: copy.console.taskStories }
    if (path === '/admin/media') return { section: copy.console.groupAdvanced, current: copy.media }
    if (path === '/admin/settings') return { section: copy.console.groupAdvanced, current: copy.settings }

    for (const branch of publicPages) {
      const pageName = pageNames[branch.pageId] ?? branch.pageId
      for (const sub of branch.subpages) {
        if (sub.to.startsWith('/admin/pages') && isSubpageActive(sub, branch.pageId)) {
          return {
            section: pageName,
            current: sub.label,
            parentLink: `/admin/pages/${branch.pageId}`,
          }
        }
      }
    }

    if (path.startsWith('/admin/pages/')) {
      const pageId = path.split('/')[3] as PageId
      const pageTitle = pageNames[pageId] ?? pageId
      return { section: copy.pages.title, current: pageTitle, parentLink: '/admin/pages' }
    }
    return { section: copy.console.groupTasks, current: copy.console.jumpOverview }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search, copy, publicPages])

  const userInitial = email ? email.charAt(0).toUpperCase() : 'O'
  const userName = email ? email.split('@')[0].replace(/[._-]/g, ' ') : copy.console.accountFallback

  const renderFlatGroup = (label: string, items: NavItem[]) => (
    <div className="admin-nav-group" key={label}>
      <span className="admin-nav-group-label">{label}</span>
      {items.map((item) => {
        const { to, label: itemLabel, icon: Icon, badge, isAttention } = item
        const active = isLinkActive(item)
        return (
          <Link
            key={to}
            to={to}
            aria-current={active ? 'page' : undefined}
            className={active ? 'active' : ''}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{itemLabel}</span>
            {badge && (
              <span className={`admin-nav-badge${isAttention ? ' is-attention' : ''}`}>
                {badge}
              </span>
            )}
          </Link>
        )
      })}
    </div>
  )

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-brand">
          <span className="brand-mark">
            <GraduationCap size={18} />
          </span>
          <span>
            <strong>{copy.brand}</strong>
            <small>{copy.console.brandSub}</small>
          </span>
        </Link>

        <nav ref={railRef} aria-label={copy.console.navAria}>
          {renderFlatGroup(copy.console.groupTasks, taskItems)}

          <div className={`admin-nav-advanced${advancedOpen ? ' is-open' : ''}`}>
            <button
              type="button"
              className="admin-nav-advanced-toggle"
              aria-expanded={advancedOpen}
              aria-controls="admin-advanced-nav"
              onClick={() => setAdvancedOpen((open) => !open)}
            >
              <LayoutTemplate size={16} aria-hidden="true" />
              <span>{copy.console.advancedToggle}</span>
              <ChevronDown size={14} className="admin-nav-advanced-chevron" aria-hidden="true" />
            </button>

            <div id="admin-advanced-nav" className="admin-nav-advanced-panel" hidden={!advancedOpen}>
              <div className="admin-nav-group admin-nav-pages-group">
                <div className="admin-nav-group-head">
                  <span className="admin-nav-group-label">{copy.pages.title}</span>
                  <span className="admin-nav-group-count">8</span>
                </div>

                <div className="admin-nav-pages-tree">
                  {publicPages.map((branch) => {
                    const Icon = branch.icon
                    const pageName = copy.pages.names[branch.pageId] ?? branch.pageId
                    const anySubActive = branch.subpages.some((sub) => isSubpageActive(sub, branch.pageId))

                    return (
                      <div
                        className={`admin-nav-page-branch${anySubActive ? ' is-current' : ''}`}
                        key={branch.pageId}
                      >
                        <Link
                          to={`/admin/pages/${branch.pageId}`}
                          className={`admin-nav-page-parent${anySubActive ? ' is-current' : ''}`}
                        >
                          <Icon size={14} aria-hidden="true" />
                          <span className="admin-nav-page-name">{pageName}</span>
                          <span className="admin-nav-page-route" dir="ltr">{branch.route}</span>
                        </Link>

                        <div className="admin-nav-sublist">
                          {branch.subpages.map((sub) => {
                            const active = isSubpageActive(sub, branch.pageId)
                            return (
                              <Link
                                key={sub.to}
                                to={sub.to}
                                aria-current={active ? 'page' : undefined}
                                className={`admin-nav-sublink${active ? ' active' : ''}`}
                              >
                                <span className="admin-nav-subdot" aria-hidden="true" />
                                <span>{sub.label}</span>
                              </Link>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {renderFlatGroup(copy.console.groupSite, siteItems)}
            </div>
          </div>
        </nav>

        <div className="admin-sidebar-footer">
          <Link className="admin-live-link" to="/" target="_blank" rel="noreferrer">
            <ExternalLink size={14} aria-hidden="true" />
            <span>{copy.backToSite}</span>
          </Link>

          <div className="admin-user-card">
            <div className="admin-user-avatar">{userInitial}</div>
            <div className="admin-user-info">
              <span className="admin-user-name" title={userName}>{userName}</span>
              <span className="admin-user-sub" title={email || undefined}>
                {email || copy.console.localDemo}
              </span>
            </div>
            <button
              className="admin-user-logout-btn"
              type="button"
              onClick={() => void signOut()}
              title={copy.logout}
              aria-label={copy.logout}
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      <section className="admin-content">
        <header className="admin-topbar">
          <div className="admin-topbar-breadcrumbs">
            {breadcrumb.parentLink ? (
              <Link to={breadcrumb.parentLink}>{breadcrumb.section}</Link>
            ) : (
              <span>{breadcrumb.section}</span>
            )}
            <span aria-hidden="true">›</span>
            <span className="current">{breadcrumb.current}</span>
          </div>

          <div className="admin-topbar-search" ref={searchWrapRef}>
            <Search size={14} aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder={copy.console.searchPlaceholder}
              aria-label={copy.console.searchAria}
              value={globalSearch}
              onFocus={() => {
                setSearchFocused(true)
                setActiveJumpIdx(0)
              }}
              onChange={(e) => {
                setGlobalSearch(e.target.value)
                setSearchFocused(true)
                setActiveJumpIdx(0)
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  setActiveJumpIdx((prev) =>
                    filteredJumpTargets.length ? (prev + 1) % filteredJumpTargets.length : 0,
                  )
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault()
                  setActiveJumpIdx((prev) =>
                    filteredJumpTargets.length
                      ? (prev - 1 + filteredJumpTargets.length) % filteredJumpTargets.length
                      : 0,
                  )
                } else if (e.key === 'Enter' && filteredJumpTargets[activeJumpIdx]) {
                  e.preventDefault()
                  navigate(filteredJumpTargets[activeJumpIdx].to)
                  setSearchFocused(false)
                  setGlobalSearch('')
                  searchInputRef.current?.blur()
                }
              }}
            />
            <span className="kbd-hint" aria-hidden="true">{shortcutHint}</span>

            {searchFocused && (
              <div className="admin-quick-jump-menu" role="listbox" aria-label={copy.console.searchListAria}>
                {filteredJumpTargets.length > 0 ? (
                  filteredJumpTargets.map((item, idx) => {
                    const Icon = item.icon
                    return (
                      <button
                        key={item.to}
                        type="button"
                        role="option"
                        aria-selected={idx === activeJumpIdx}
                        className={`admin-quick-jump-item${idx === activeJumpIdx ? ' is-active' : ''}`}
                        onMouseEnter={() => setActiveJumpIdx(idx)}
                        onClick={() => {
                          navigate(item.to)
                          setSearchFocused(false)
                          setGlobalSearch('')
                        }}
                      >
                        <Icon size={13} className="admin-quick-jump-icon" aria-hidden="true" />
                        <span className="admin-quick-jump-group">{item.group}</span>
                        <span className="admin-quick-jump-label">{item.label}</span>
                        {idx === activeJumpIdx && (
                          <CornerDownLeft size={12} className="admin-quick-jump-enter" aria-hidden="true" />
                        )}
                      </button>
                    )
                  })
                ) : (
                  <div className="admin-quick-jump-empty">{copy.console.searchEmpty}</div>
                )}
              </div>
            )}
          </div>

          <div className="admin-topbar-actions">
            <div
              className="admin-session-pill"
              title={mode === 'server' ? copy.console.sessionServer : copy.console.sessionDemo}
            >
              <span className={`admin-session-dot${mode === 'demo' ? ' is-demo' : ''}`} aria-hidden="true" />
              <span>{mode === 'server' ? copy.console.sessionServer : copy.console.sessionDemo}</span>
            </div>

            <button
              type="button"
              className="admin-publish-cta-btn"
              onClick={() => void publish()}
              disabled={publishing || (pendingCount === 0 && !(publishResult && !publishResult.ok))}
              title={pendingCount > 0 ? copy.publishBar.pending : copy.publishBar.allPublished}
            >
              <UploadCloud size={14} aria-hidden="true" />
              <span>{publishing ? copy.publishBar.publishing : copy.pages.publish}</span>
              {pendingCount > 0 && <span className="admin-publish-dot" aria-hidden="true" />}
            </button>
          </div>
        </header>

        <Outlet />
        <PublishBar />
      </section>
    </div>
  )
}

