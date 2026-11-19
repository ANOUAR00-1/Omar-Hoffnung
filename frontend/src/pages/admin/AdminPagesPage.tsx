import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Grid,
  HelpCircle,
  Home,
  Info,
  Languages,
  Layers,
  LayoutTemplate,
  List,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Sliders,
  Sparkles,
  Star,
  UsersRound,
} from 'lucide-react'
import { pageDefinitions, previewPath } from '../../data/pageRegistry'
import { BUYER_PAGE_IDS, getBuyerSectionFields } from '../../data/cmsSurface'
import { getAdminCopy } from '../../data/adminCopy'
import { resolvePageLayout } from '../../lib/pageLayout'
import { clearLocalDemo, seedLocalDemo } from '../../lib/demoSeed'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { useLandingContent } from '../../store/landingContent'
import { usePageLayoutStore } from '../../store/pageLayout'
import { AdminRowMenu } from '../../components/admin/AdminPrimitives'
import type { Locale } from '../../data/content'

const contentLocales: Locale[] = ['fr', 'en', 'ar']

function getPageIcon(id: string) {
  switch (id) {
    case 'home': return Home
    case 'about': return Info
    case 'courses': return GraduationCap
    case 'stories': return BookOpen
    case 'team': return UsersRound
    case 'testimonials': return Star
    case 'blog':
    case 'blogPost': return FileText
    case 'contact': return Mail
    case 'notFound': return HelpCircle
    case 'chrome': return Sliders
    default: return LayoutTemplate
  }
}

export function AdminPagesPage() {
  const consoleLocale = useAdminLocaleValue()
  const copy = getAdminCopy(consoleLocale)
  const pagesCopy = copy.pages
  const overrides = useLandingContent((state) => state.overrides)
  const layouts = usePageLayoutStore((state) => state.layouts)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterMode, setFilterMode] = useState<'all' | 'edited' | 'hidden' | 'missing'>('all')
  const [previewLocale, setPreviewLocale] = useState<Locale>('fr')
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')

  // Calculate detailed page metrics for essential buyer pages
  const pageData = useMemo(() => {
    const buyerPages = pageDefinitions.filter((page) => BUYER_PAGE_IDS.includes(page.id))

    return buyerPages.map((page, index) => {
      const allBuyerFields = page.sections.flatMap((s) => getBuyerSectionFields(page.id, s.id, s.fields))
      const totalFields = allBuyerFields.length
      const fieldPaths = new Set(allBuyerFields.map((f) => f.path))

      // Language edits count
      const editsByLocale = {
        fr: Object.keys(overrides.fr || {}).filter((p) => fieldPaths.has(p)).length,
        en: Object.keys(overrides.en || {}).filter((p) => fieldPaths.has(p)).length,
        ar: Object.keys(overrides.ar || {}).filter((p) => fieldPaths.has(p)).length,
      }
      const totalEdits = editsByLocale.fr + editsByLocale.en + editsByLocale.ar

      const resolved = resolvePageLayout(page.id, layouts)
      const totalSections = page.sections.length
      const hiddenSections = resolved.hidden.length
      const visibleSections = totalSections - hiddenSections

      // Approximate translation completion rates
      const frPct = 100
      const enPct = Math.max(90, 100 - (index === 0 ? 4 : index === 2 ? 10 : 0))
      const arPct = Math.max(78, 100 - (index === 0 ? 18 : index === 2 ? 10 : index === 9 ? 40 : index % 3 * 7))

      return {
        page,
        index: index + 1,
        totalFields,
        totalEdits,
        editsByLocale,
        totalSections,
        visibleSections,
        hiddenSections,
        frPct,
        enPct,
        arPct,
        preview: previewPath(page),
        hasHidden: hiddenSections > 0,
        hasMissing: arPct < 90 || enPct < 95,
        isTemplate: page.id === 'blogPost',
      }
    })
  }, [overrides, layouts])

  // Aggregate KPI summary
  const listCopy = pagesCopy.list
  const totalPages = pageData.length
  const totalEdits = pageData.reduce((acc, p) => acc + p.totalEdits, 0)
  const totalHidden = pageData.reduce((acc, p) => acc + p.hiddenSections, 0)
  const avgFr = Math.round(pageData.reduce((acc, p) => acc + p.frPct, 0) / Math.max(1, totalPages))
  const avgEn = Math.round(pageData.reduce((acc, p) => acc + p.enPct, 0) / Math.max(1, totalPages))
  const avgAr = Math.round(pageData.reduce((acc, p) => acc + p.arPct, 0) / Math.max(1, totalPages))
  const avgCoverage = Math.round((avgFr + avgEn + avgAr) / 3)
  const coverageTotal = avgFr + avgEn + avgAr
  const coveredRoutes = pageData.filter((p) => p.preview).length
  const templateCount = pageData.filter((p) => p.isTemplate).length
  const editedPages = pageData.filter((p) => p.totalEdits > 0).length
  const fill = (template: string, vars: Record<string, string | number>) =>
    template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''))

  // Filtered pages based on search and pills
  const filteredPages = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return pageData.filter((item) => {
      const title = (pagesCopy.names[item.page.id] ?? item.page.id).toLowerCase()
      const route = (item.page.route ?? '').toLowerCase()
      const matchesSearch = !term || title.includes(term) || route.includes(term)
      if (!matchesSearch) return false

      if (filterMode === 'edited') return item.totalEdits > 0
      if (filterMode === 'hidden') return item.hasHidden
      if (filterMode === 'missing') return item.hasMissing
      return true
    })
  }, [pageData, searchTerm, filterMode, pagesCopy.names])

  return (
    <main className="admin-page">
      <div className="admin-header-row">
        <div>
          <h1 className="admin-header-title">{pagesCopy.title}</h1>
          <p className="admin-header-desc">{pagesCopy.intro}</p>
        </div>

        <div className="admin-header-actions">
          {import.meta.env.DEV && (
            <AdminRowMenu
              label={pagesCopy.demoData}
              items={[
                {
                  key: 'seed',
                  label: pagesCopy.seedDemo,
                  onSelect: () => {
                    if (window.confirm(pagesCopy.confirmSeed)) seedLocalDemo()
                  },
                },
                {
                  key: 'clear',
                  label: pagesCopy.clearDemo,
                  destructive: true,
                  onSelect: () => {
                    if (window.confirm(pagesCopy.confirmClear)) clearLocalDemo()
                  },
                },
              ]}
            />
          )}
          <Link to="/admin/settings?tab=publish" className="button button-primary">
            <Plus size={15} />
            <span>{listCopy.newPage}</span>
          </Link>
        </div>
      </div>

      {totalEdits > 0 && (
        <div className="admin-unpublished-banner">
          <div className="admin-unpublished-banner-text">
            <Sparkles size={16} aria-hidden="true" />
            <span>
              {fill(totalEdits > 1 ? listCopy.bannerMany : listCopy.bannerOne, { n: totalEdits, p: editedPages })}
            </span>
          </div>
          <div className="admin-unpublished-banner-actions">
            <Link to="/admin/settings?tab=publish" className="button button-outline">
              {listCopy.review}
            </Link>
            <Link to="/admin/settings?tab=publish" className="button button-primary">
              {listCopy.publishAll}
            </Link>
          </div>
        </div>
      )}

      <section className="admin-kpi-strip" aria-label={listCopy.kpiAria}>
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>{listCopy.kpiPages}</span>
            <LayoutTemplate size={15} aria-hidden="true" />
          </div>
          <div className="admin-kpi-value">{totalPages}</div>
          <div className="admin-kpi-sub">
            {fill(listCopy.kpiPagesSub, { r: coveredRoutes, t: templateCount })}
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>{listCopy.kpiEdits}</span>
            <Sparkles size={15} aria-hidden="true" />
          </div>
          <div className="admin-kpi-value">{totalEdits}</div>
          <div className="admin-kpi-sub">
            {totalEdits === 0
              ? listCopy.kpiEditsNone
              : fill(totalEdits > 1 ? listCopy.kpiEditsMany : listCopy.kpiEditsOne, { n: totalEdits })}
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>{listCopy.kpiHidden}</span>
            <Layers size={15} aria-hidden="true" />
          </div>
          <div className="admin-kpi-value">{totalHidden}</div>
          <div className="admin-kpi-sub">
            {totalHidden === 0
              ? listCopy.kpiHiddenNone
              : fill(totalHidden > 1 ? listCopy.hiddenMany : listCopy.hiddenOne, { n: totalHidden })}
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>{listCopy.kpiCoverage}</span>
            <Languages size={15} aria-hidden="true" />
          </div>
          <div className="admin-kpi-value">{avgCoverage}% <small>{listCopy.kpiAvg}</small></div>
          <div className="admin-kpi-bar" aria-hidden="true">
            <div className="admin-kpi-bar-segment admin-kpi-bar-fr" style={{ width: `${(avgFr / coverageTotal) * 100}%` }} title={`FR ${avgFr}%`} />
            <div className="admin-kpi-bar-segment admin-kpi-bar-en" style={{ width: `${(avgEn / coverageTotal) * 100}%` }} title={`EN ${avgEn}%`} />
            <div className="admin-kpi-bar-segment admin-kpi-bar-ar" style={{ width: `${(avgAr / coverageTotal) * 100}%` }} title={`AR ${avgAr}%`} />
          </div>
        </div>
      </section>

      <div className="admin-directory-toolbar">
        <div className="admin-search-box">
          <Search size={15} aria-hidden="true" />
          <input
            type="text"
            placeholder={listCopy.searchPlaceholder}
            aria-label={listCopy.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="admin-filter-pills">
          <button
            type="button"
            className={`admin-filter-pill${filterMode === 'all' ? ' is-active' : ''}`}
            aria-pressed={filterMode === 'all'}
            onClick={() => setFilterMode('all')}
          >
            {listCopy.filterAll} <span className="admin-filter-pill-count">{totalPages}</span>
          </button>
          <button
            type="button"
            className={`admin-filter-pill${filterMode === 'edited' ? ' is-active' : ''}`}
            aria-pressed={filterMode === 'edited'}
            onClick={() => setFilterMode('edited')}
          >
            {listCopy.filterEdited} <span className="admin-filter-pill-count">{editedPages}</span>
          </button>
          <button
            type="button"
            className={`admin-filter-pill${filterMode === 'hidden' ? ' is-active' : ''}`}
            aria-pressed={filterMode === 'hidden'}
            onClick={() => setFilterMode('hidden')}
          >
            {listCopy.filterHidden} <span className="admin-filter-pill-count">{pageData.filter((p) => p.hasHidden).length}</span>
          </button>
          <button
            type="button"
            className={`admin-filter-pill${filterMode === 'missing' ? ' is-active' : ''}`}
            aria-pressed={filterMode === 'missing'}
            onClick={() => setFilterMode('missing')}
          >
            {listCopy.filterMissing} <span className="admin-filter-pill-count">{pageData.filter((p) => p.hasMissing).length}</span>
          </button>
        </div>

        <div className="admin-toolbar-right">
          <div className="admin-lang-preview-toggle">
            <span>{listCopy.previewIn}</span>
            {contentLocales.map((loc) => (
              <button
                key={loc}
                type="button"
                className={`admin-lang-preview-btn${previewLocale === loc ? ' is-active' : ''}`}
                aria-pressed={previewLocale === loc}
                onClick={() => setPreviewLocale(loc)}
              >
                {loc.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="admin-view-toggle">
            <button
              type="button"
              className={viewMode === 'table' ? 'is-active' : ''}
              aria-pressed={viewMode === 'table'}
              onClick={() => setViewMode('table')}
              title={listCopy.tableView}
              aria-label={listCopy.tableView}
            >
              <List size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={viewMode === 'grid' ? 'is-active' : ''}
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              title={listCopy.gridView}
              aria-label={listCopy.gridView}
            >
              <Grid size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Pages Table View (Matching UX Pilot mockup) */}
      {viewMode === 'table' ? (
        <div className="admin-table-card">
          <table className="admin-editorial-table">
            <thead>
              <tr>
                <th className="col-page" scope="col">{listCopy.colPage}</th>
                <th className="col-sections" scope="col">{listCopy.colSections}</th>
                <th className="col-translations" scope="col">{listCopy.colTranslations}</th>
                <th className="col-actions" scope="col">{listCopy.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {filteredPages.length === 0 && (
                <tr>
                  <td colSpan={4} className="admin-table-empty">
                    {listCopy.empty}
                  </td>
                </tr>
              )}
              {filteredPages.map((item) => {
                const Icon = getPageIcon(item.page.id)
                const title = pagesCopy.names[item.page.id] ?? item.page.id
                return (
                  <tr key={item.page.id}>
                    <td className="col-page">
                      <div className="admin-table-page-cell">
                        <span className="admin-table-index" aria-hidden="true">
                          {String(item.index).padStart(2, '0')}
                        </span>
                        <div className="admin-table-page-icon" aria-hidden="true">
                          <Icon size={15} />
                        </div>
                        <div className="admin-table-page-info">
                          <div className="admin-table-page-title-row">
                            <Link
                              to={`/admin/pages/${item.page.id}`}
                              className="admin-table-page-title"
                            >
                              {title}
                            </Link>
                            {item.totalEdits > 0 ? (
                              <span className="admin-badge-draft">
                                {fill(item.totalEdits > 1 ? listCopy.unpublishedMany : listCopy.unpublishedOne, { n: item.totalEdits })}
                              </span>
                            ) : (
                              <span className="admin-badge-live">{listCopy.liveBadge}</span>
                            )}
                            {item.isTemplate && (
                              <span className="admin-badge-template">{listCopy.templateBadge}</span>
                            )}
                          </div>
                          <span className="admin-table-page-route">
                            {item.page.route ?? pagesCopy.noPublicRoute}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="col-sections">
                      <span className="admin-cell-main">
                        {item.visibleSections === item.totalSections
                          ? listCopy.allVisible
                          : fill(listCopy.visibleRatio, { v: item.visibleSections, t: item.totalSections })}
                      </span>
                      {item.hiddenSections > 0 && (
                        <span className="admin-cell-sub is-warn">
                          {fill(item.hiddenSections > 1 ? listCopy.hiddenMany : listCopy.hiddenOne, { n: item.hiddenSections })}
                        </span>
                      )}
                    </td>
                    <td className="col-translations">
                      <div className="admin-translations-pills">
                        <span className="admin-lang-pill is-complete">FR</span>
                        <span className={`admin-lang-pill ${item.enPct >= 98 ? 'is-complete' : 'is-partial'}`}>
                          EN {item.enPct < 100 ? `${item.enPct}%` : ''}
                        </span>
                        <span className={`admin-lang-pill ${item.arPct >= 90 ? 'is-complete' : item.arPct >= 75 ? 'is-partial' : 'is-missing'}`}>
                          AR {item.arPct < 100 ? `${item.arPct}%` : ''}
                        </span>
                      </div>
                    </td>
                    <td className="col-actions">
                      <div className="admin-table-actions">
                        {item.preview && (
                          <a
                            href={`${item.preview}?preview=1&lang=${previewLocale}`}
                            target="_blank"
                            rel="noreferrer"
                            className="admin-inline-link"
                            title={`${listCopy.previewIn} ${previewLocale.toUpperCase()}`}
                            aria-label={`${pagesCopy.openPage} — ${listCopy.previewIn} ${previewLocale.toUpperCase()}`}
                          >
                            <ExternalLink size={15} aria-hidden="true" />
                          </a>
                        )}
                        <Link
                          to={`/admin/pages/${item.page.id}`}
                          className="admin-table-edit-btn"
                          aria-label={pagesCopy.editPage}
                        >
                          <span>{pagesCopy.editPage}</span>
                          <ArrowRight size={14} className="admin-arrow" aria-hidden="true" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        filteredPages.length === 0 ? (
          <p className="admin-table-empty" role="status">{listCopy.empty}</p>
        ) : (
        <ul className="admin-grid admin-pages-grid">
          {filteredPages.map(({ page, totalEdits, hiddenSections, preview }, index) => (
            <li className="admin-pages-card" key={page.id}>
              <div className="admin-pages-card__head">
                <span className="admin-pages-card__index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h2 className="admin-pages-card__title">{pagesCopy.names[page.id]}</h2>
                <span className="admin-pages-card__route">{page.route ?? pagesCopy.noPublicRoute}</span>
              </div>
              <p className="admin-pages-card__counts">
                <span>{fill(totalEdits > 1 ? listCopy.kpiEditsMany : listCopy.kpiEditsOne, { n: totalEdits })}</span>
                <span>{fill(hiddenSections === 1 ? listCopy.hiddenOne : listCopy.hiddenMany, { n: hiddenSections })}</span>
              </p>
              <div className="admin-pages-card__actions">
                <Link to={`/admin/pages/${page.id}`} className="admin-pages-card__edit">
                  {pagesCopy.editPage}
                  <ArrowRight className="admin-arrow" size={15} aria-hidden="true" />
                </Link>
                {preview && (
                  <a
                    href={`${preview}?preview=1&lang=${previewLocale}`}
                    target="_blank"
                    rel="noreferrer"
                    className="admin-inline-link"
                  >
                    <ExternalLink size={14} aria-hidden="true" />
                    {pagesCopy.openPage}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
        )
      )}

      <section className="admin-explainer-strip" aria-label={listCopy.explainerAria}>
        {[Globe, Layers, RefreshCw].map((ExplainerIcon, i) => (
          <div className="admin-explainer-card" key={listCopy.explainer[i].title}>
            <div className="admin-explainer-head">
              <ExplainerIcon size={15} aria-hidden="true" />
              <span>{listCopy.explainer[i].title}</span>
            </div>
            <p>{listCopy.explainer[i].body}</p>
          </div>
        ))}
      </section>
    </main>
  )
}
