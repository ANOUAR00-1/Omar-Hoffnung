import { useEffect, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  ChevronUp,
  ChevronsUpDown,
  GripVertical,
  HelpCircle,
  Image as ImageIcon,
  Info,
  Layers,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import type { Locale } from '../../data/content'
import { getAdminCopy } from '../../data/adminCopy'
import { pageById, type PageDef, type PageId } from '../../data/pageRegistry'
import { getBuyerSectionFields, isBuyerSectionVisible } from '../../data/cmsSurface'
import { landingFieldDefault, landingImageDefault, resolveLandingImage } from '../../lib/landingResolver'
import { youtubeVideoId } from '../../lib/youtube'
import { sameImageSource } from '../../lib/imageLink'
import { groupFields, groupLabel, leafFields, type FieldGroup } from '../../lib/fieldGroups'
import { fieldCaption, CopyField } from '../../components/admin/CopyField'
import { AdminMediaPicker } from '../../components/admin/AdminMediaPicker'
import { AdminRowMenu } from '../../components/admin/AdminPrimitives'
import { AdminHomePhotosPage } from './AdminHomePhotosPage'
import {
  HeroSlidesEditor,
  JourneySectionEditor,
  ShowcaseGalleryEditor,
  SingleMediaSpotlight,
  VideoTestimonialsEditor,
} from '../../components/admin/SectionMediaEditors'
import { Modal } from '../../components/ui'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { useLandingContent } from '../../store/landingContent'
import { usePageLayout, usePageLayoutStore } from '../../store/pageLayout'

const SINGLE_IMAGE_PATHS: Record<string, string> = {
  'about:hero': 'img.about.hero',
  'about:story': 'img.about.story',
  'courses:hero': 'img.courses.hero',
  'stories:hero': 'img.stories.hero',
  'stories:community': 'img.stories.social',
  'team:hero': 'img.team.hero',
  'testimonials:hero': 'img.testimonials.hero',
  'blog:hero': 'img.blog.hero',
}
const contentLocales: Locale[] = ['fr', 'en', 'ar']

export function AdminPageDetailPage() {
  const { pageId } = useParams()
  const [searchParams] = useSearchParams()
  const page = pageById(pageId as PageId)
  if (!page) return <Navigate to="/admin/pages" replace />
  if (page.id === 'home' && searchParams.get('tab') === 'photos') return <AdminHomePhotosPage />
  return <PageEditor page={page} />
}

function getTargetSectionsFromQuery(pageId: PageId, searchParams: URLSearchParams): string[] | null {
  const sectionParam = searchParams.get('section')
  const tabParam = searchParams.get('tab')

  if (pageId === 'stories' && tabParam === 'photos') return ['hero', 'community']
  if (pageId === 'testimonials' && tabParam === 'media') return ['hero', 'video']
  if (pageId === 'contact' && sectionParam === 'hero') return ['hero', 'info-cards']
  if (pageId === 'contact' && sectionParam === 'form') return ['form', 'map', 'faq']
  if (sectionParam) return [sectionParam]
  return null
}

function getSectionIcon(id: string) {
  if (id.includes('hero')) return ImageIcon
  if (id.includes('about') || id.includes('info')) return Info
  if (id.includes('course') || id.includes('prospectus')) return BookOpen
  if (id.includes('faq')) return HelpCircle
  return Layers
}

function PageEditor({ page }: { page: PageDef }) {
  const consoleLocale = useAdminLocaleValue()
  const copy = getAdminCopy(consoleLocale)
  const pages = copy.pages
  const detail = copy.detail
  const fieldLabels = copy.landing
  const [contentLocale, setContentLocale] = useState<Locale>(consoleLocale)
  const overrides = useLandingContent((state) => state.overrides[contentLocale])
  const allOverrides = useLandingContent((state) => state.overrides)
  const clearField = useLandingContent((state) => state.clearField)
  const clearPaths = useLandingContent((state) => state.clearPaths)
  const setField = useLandingContent((state) => state.setField)

  const layout = usePageLayout(page.id)
  const move = usePageLayoutStore((state) => state.move)
  const setOrder = usePageLayoutStore((state) => state.setOrder)
  const toggleHidden = usePageLayoutStore((state) => state.toggleHidden)
  const resetSection = usePageLayoutStore((state) => state.resetSection)
  const resetPage = usePageLayoutStore((state) => state.resetPage)

  const [searchParams] = useSearchParams()
  const searchKey = searchParams.toString()
  const [term, setTerm] = useState('')
  const [browsePath, setBrowsePath] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState({ text: '', seq: 0 })
  const announce = (text: string) => setAnnouncement((prev) => ({ text, seq: prev.seq + 1 }))
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = getTargetSectionsFromQuery(page.id, searchParams)
    return new Set(initial ?? [])
  })

  useEffect(() => {
    const targets = getTargetSectionsFromQuery(page.id, searchParams)
    if (!targets) {
      setExpandedIds(new Set())
      return
    }
    setExpandedIds(new Set(targets))
    const sectionParam = searchParams.get('section')
    if (sectionParam && sectionParam !== 'hero') {
      requestAnimationFrame(() => {
        document.getElementById(`section-card-${sectionParam}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      })
    }
  }, [page.id, searchKey])
  const toggleExpanded = (id: string) =>
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const openSection = (id: string) =>
    setExpandedIds((prev) => (prev.has(id) ? prev : new Set(prev).add(id)))
  const [activeGroups, setActiveGroups] = useState<Record<string, string>>({})
  const [activeSubGroups, setActiveSubGroups] = useState<Record<string, string>>({})
  const [confirm, setConfirm] = useState<{ kind: 'fields' | 'order' | 'page'; sectionId?: string } | null>(null)
  const [filterEditedOnly, setFilterEditedOnly] = useState(false)
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState<{ id: string; position: 'above' | 'below' } | null>(null)
  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null)
  const playingVideoId = playingVideoUrl ? youtubeVideoId(playingVideoUrl) : ''

  const read = useMemo(
    () => (path: string) => overrides[path] || landingFieldDefault(contentLocale, path),
    [overrides, contentLocale],
  )
  const sectionLabel = (id: string) => pages.sections[id] ?? id
  const movable = layout.sections.filter((section) => !section.pin)

  const buyerVisibleDefs = useMemo(
    () => page.sections.filter((s) => isBuyerSectionVisible(page.id, s.id)),
    [page],
  )

  const pageFieldPaths = useMemo(
    () => new Set(buyerVisibleDefs.flatMap((s) => getBuyerSectionFields(page.id, s.id, s.fields).map((f) => f.path))),
    [buyerVisibleDefs, page.id],
  )

  // Pending changes on this specific page
  const pagePendingChanges = useMemo(() => {
    const list: { path: string; locale: Locale }[] = []
    for (const loc of contentLocales) {
      const locMap = allOverrides[loc] || {}
      for (const [path, val] of Object.entries(locMap)) {
        if (pageFieldPaths.has(path) && val) {
          list.push({ path, locale: loc })
        }
      }
    }
    return list
  }, [allOverrides, pageFieldPaths])

  const totalEdited = buyerVisibleDefs
    .flatMap((section) => getBuyerSectionFields(page.id, section.id, section.fields))
    .filter((field) => Boolean(overrides[field.path])).length

  const localeStats = useMemo(() => {
    const allFields = buyerVisibleDefs.flatMap((s) => getBuyerSectionFields(page.id, s.id, s.fields))
    const requiredFields = allFields.filter((f) => !f.allowEmpty)
    const count = requiredFields.length || 1
    return contentLocales.reduce(
      (acc, loc) => {
        const locOverrides = allOverrides[loc] || {}
        let filled = 0
        let editedCount = 0
        for (const f of requiredFields) {
          const val = locOverrides[f.path] || landingFieldDefault(loc, f.path)
          if (val && val.trim().length > 0) filled += 1
        }
        for (const f of allFields) {
          if (locOverrides[f.path]) editedCount += 1
        }
        acc[loc] = { pct: Math.round((filled / count) * 100), edited: editedCount }
        return acc
      },
      {} as Record<Locale, { pct: number; edited: number }>,
    )
  }, [page, allOverrides])

  const handleDropSection = (targetId: string, position: 'above' | 'below') => {
    if (!draggedId || draggedId === targetId) return
    const movableIds = movable.map((s) => s.id)
    const fromIdx = movableIds.indexOf(draggedId)
    const toIdx = movableIds.indexOf(targetId)
    if (fromIdx === -1 || toIdx === -1) return
    const nextOrder = movableIds.filter((id) => id !== draggedId)
    const insertBase = nextOrder.indexOf(targetId)
    const insertAt = position === 'below' ? insertBase + 1 : insertBase
    nextOrder.splice(insertAt, 0, draggedId)
    setOrder(page.id, nextOrder)
    announce(`${sectionLabel(draggedId)} · ${pages.moved}`)
  }

  const groupedBySection = useMemo(
    () => new Map(page.sections.map((section) => [section.id, groupFields(page.id, section.id, getBuyerSectionFields(page.id, section.id, section.fields))])),
    [page],
  )
  const groupLabels = pages.groupLabels
  const needle = term.trim().toLowerCase()

  const matchesField = (field: (typeof page.sections)[number]['fields'][number]) =>
    field.path.toLowerCase().includes(needle)
    || fieldLabels.roles[field.role].toLowerCase().includes(needle)
    || read(field.path).toLowerCase().includes(needle)

  const matchesGroup = (group: FieldGroup) =>
    !needle
    || groupLabel(group, groupLabels).toLowerCase().includes(needle)
    || leafFields([group]).some(matchesField)

  const onGroupKeys = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    tabIds: string[],
    index: number,
    select: (next: number) => void,
  ) => {
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
    let next = index
    if (event.key === 'ArrowRight') next = rtl ? index - 1 : index + 1
    else if (event.key === 'ArrowLeft') next = rtl ? index + 1 : index - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabIds.length - 1
    else return
    if (next < 0 || next >= tabIds.length || next === index) return
    event.preventDefault()
    select(next)
    document.getElementById(tabIds[next])?.focus()
  }

  const visibleSections = layout.sections.filter((section) => {
    if (!isBuyerSectionVisible(page.id, section.id)) return false
    const def = page.sections.find((entry) => entry.id === section.id)
    if (!def) return false
    if (filterEditedOnly) {
      const hasEdited = def.fields.some((f) => Boolean(overrides[f.path]))
      if (!hasEdited) return false
    }
    if (!needle) return true
    const groups = groupedBySection.get(section.id) ?? []
    return sectionLabel(section.id).toLowerCase().includes(needle) || groups.some(matchesGroup)
  })

  const runReset = () => {
    if (!confirm) return
    if (confirm.kind === 'fields' && confirm.sectionId) {
      const section = page.sections.find((entry) => entry.id === confirm.sectionId)
      if (section) {
        clearPaths(contentLocale, section.fields.map((field) => field.path))
        announce(`${sectionLabel(section.id)} · ${pages.resetFields}`)
      }
    } else if (confirm.kind === 'order' && confirm.sectionId) {
      resetSection(page.id, confirm.sectionId)
      announce(`${sectionLabel(confirm.sectionId)} · ${pages.resetOrder}`)
    } else if (confirm.kind === 'page') {
      resetPage(page.id)
      announce(pages.resetPage)
    }
    setConfirm(null)
  }

  const confirmTitle =
    confirm?.kind === 'fields'
      ? pages.confirmResetFields
      : confirm?.kind === 'order'
        ? pages.confirmResetOrder
        : pages.confirmResetPage

  const pageTitle = pages.names[page.id] ?? page.id

  const visualSummaryFor = (sectionId: string): string | null => {
    const key = page.id + ':' + sectionId
    if (key === 'home:hero') return detail.summaryHero
    if (key === 'home:showcase') return detail.summaryShowcase
    if (key === 'home:journey') return detail.summaryJourney
    if (key === 'home:video-testimonials' || key === 'testimonials:video') return detail.summaryVideo
    if (SINGLE_IMAGE_PATHS[key]) return detail.summaryPhoto
    return null
  }

  return (
    <main className="admin-page admin-detail-page">
      {/* Header */}
      <header className="admin-detail-header">
        <div className="admin-detail-header-top">
          <div className="admin-detail-title-group">
            <h1 className="admin-header-title" style={{ margin: 0 }}>
              {pageTitle}
            </h1>
            <span className="admin-detail-route-badge" dir="ltr">{page.route ?? '/'}</span>
            {pagePendingChanges.length > 0 && (
              <span className="admin-badge-draft">
                {pagePendingChanges.length} {pages.edited}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Consolidated Working Toolbar */}
      <div className="admin-detail-toolbar">
        {/* Language Tabs with live % complete */}
        <div className="admin-detail-lang-tabs" role="group" aria-label={fieldLabels.language}>
          {contentLocales.map((loc) => {
            const stat = localeStats[loc]
            const isWarn = stat.pct < 100
            return (
              <button
                key={loc}
                type="button"
                className={`admin-detail-lang-tab${contentLocale === loc ? ' is-active' : ''}${isWarn ? ' is-warning' : ''}`}
                aria-pressed={contentLocale === loc}
                onClick={() => setContentLocale(loc)}
              >
                <span>{loc.toUpperCase()}</span>
                <span className="lang-pct">{stat.pct}%</span>
              </button>
            )
          })}
        </div>

        {/* Cross-section search */}
        <div className="admin-search-box admin-detail-search">
          <Search size={14} />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={detail.filterPlaceholder}
            aria-label={detail.filterPlaceholder}
          />
          {term && (
            <button
              type="button"
              className="admin-search-clear"
              onClick={() => setTerm('')}
              aria-label={detail.clearSearch}
            >
              <X size={12} />
            </button>
          )}
        </div>

        {/* Filter chips */}
        <div className="admin-filter-pills">
          <button
            type="button"
            className={`admin-filter-pill${filterEditedOnly ? ' is-active' : ''}`}
            aria-pressed={filterEditedOnly}
            onClick={() => setFilterEditedOnly(!filterEditedOnly)}
          >
            <SlidersHorizontal size={12} />
            <span>{detail.onlyEdited}</span>
            {totalEdited > 0 && <span className="admin-filter-pill-count">{totalEdited}</span>}
          </button>
          <button
            type="button"
            className="admin-filter-pill"
            onClick={() => setConfirm({ kind: 'page' })}
          >
            <RotateCcw size={12} />
            <span>{pages.resetPage}</span>
          </button>
        </div>
      </div>

      {/* Sections Workspace */}
      <div className="admin-detail-workspace">
        {/* Left Column: Sections List */}
        <div className="admin-detail-main">
          <div className="admin-sections-header">
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span className="admin-sections-title">{detail.sectionsTitle}</span>
              <span className="admin-sections-count-chip">{visibleSections.length}</span>
            </div>
            <div className="admin-sections-header-actions">
              <button
                type="button"
                className="admin-sections-expand-btn"
                onClick={() => {
                  const allExpanded =
                    visibleSections.length > 0 && visibleSections.every((s) => expandedIds.has(s.id))
                  setExpandedIds(allExpanded ? new Set() : new Set(visibleSections.map((s) => s.id)))
                }}
              >
                <ChevronsUpDown size={13} aria-hidden="true" />
                <span>
                  {visibleSections.length > 0 && visibleSections.every((s) => expandedIds.has(s.id))
                    ? detail.collapseAll
                    : detail.expandAll}
                </span>
              </button>
            </div>
          </div>

          <p key={announcement.seq} className="visually-hidden" role="status" aria-live="polite">
            {announcement.text}
          </p>

          <div className="admin-pages-sections">
            {visibleSections.map((section, sIndex) => {
              const def = page.sections.find((entry) => entry.id === section.id)
              const rawFields = def?.fields ?? []
              const fields = getBuyerSectionFields(page.id, section.id, rawFields)
              const edited = fields.filter((field) => Boolean(overrides[field.path])).length
              const index = movable.findIndex((entry) => entry.id === section.id)
              const bodyId = `section-body-${section.id}`
              const expanded = expandedIds.has(section.id)
              const locked = Boolean(section.pin || section.required)
              const isPinned = Boolean(section.pin)
              const Icon = getSectionIcon(section.id)

              const groups = groupedBySection.get(section.id) ?? []
              const visibleGroups = needle ? groups.filter(matchesGroup) : groups
              const groupKey = `${page.id}:${section.id}`
              const activeGroup = visibleGroups.find((group) => group.id === activeGroups[groupKey]) ?? visibleGroups[0]
              const children = activeGroup?.children
              const subKey = `${groupKey}:${activeGroup?.id ?? ''}`
              const activeChild = children?.find((group) => group.id === activeSubGroups[subKey]) ?? children?.[0]
              const panelFields = children ? activeChild?.fields ?? [] : activeGroup?.fields ?? []
              const groupIndex = visibleGroups.findIndex((group) => group === activeGroup)
              const blurActive = () => (document.activeElement as HTMLElement | null)?.blur()

              const missingCount = fields.filter((f) => {
                if (f.allowEmpty) return false
                const val = read(f.path)
                return !val || val.trim().length === 0
              }).length
              const isDragging = draggedId === section.id
              const dropPos = dragOver?.id === section.id ? dragOver.position : null

              const singleImageKey = `${page.id}:${section.id}`
              const singleImagePath = SINGLE_IMAGE_PATHS[singleImageKey]
              const singleImage = singleImagePath ? detail.singleImages[singleImageKey] : undefined
              const visualSummary = visualSummaryFor(section.id)
              const isVideoSection =
                (page.id === 'home' && section.id === 'video-testimonials') ||
                (page.id === 'testimonials' && section.id === 'video')
              const editorProps = {
                contentLocale,
                overrides,
                read,
                setField,
                clearField,
                onBrowse: (path: string) => setBrowsePath(path),
                announce,
                resetLabel: fieldLabels.reset,
                modifiedLabel: fieldLabels.modified,
                mediaLabels: copy.mediaEditor,
              }

              return (
                <article
                  id={`section-card-${section.id}`}
                  className={[
                    'admin-section-card-v2',
                    expanded ? 'is-expanded' : '',
                    isPinned ? 'is-pinned' : '',
                    section.hidden ? 'is-hidden' : '',
                    isDragging ? 'is-dragging' : '',
                    dropPos === 'above' ? 'is-drag-over-above' : '',
                    dropPos === 'below' ? 'is-drag-over-below' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  key={section.id}
                  draggable={!isPinned && !expanded}
                  onDragStart={(e) => {
                    if (isPinned) return
                    setDraggedId(section.id)
                    e.dataTransfer.effectAllowed = 'move'
                    e.dataTransfer.setData('text/plain', section.id)
                  }}
                  onDragOver={(e) => {
                    if (isPinned || !draggedId || draggedId === section.id) return
                    e.preventDefault()
                    e.dataTransfer.dropEffect = 'move'
                    const rect = e.currentTarget.getBoundingClientRect()
                    const position = e.clientY < rect.top + rect.height / 2 ? 'above' : 'below'
                    if (dragOver?.id !== section.id || dragOver.position !== position) {
                      setDragOver({ id: section.id, position })
                    }
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      if (dragOver?.id === section.id) setDragOver(null)
                    }
                  }}
                  onDrop={(e) => {
                    if (isPinned || !draggedId || draggedId === section.id) return
                    e.preventDefault()
                    handleDropSection(section.id, dragOver?.position ?? 'below')
                    setDraggedId(null)
                    setDragOver(null)
                  }}
                  onDragEnd={() => {
                    setDraggedId(null)
                    setDragOver(null)
                  }}
                >
                  <div className="admin-section-card-bar">
                    <div
                      className={`admin-section-drag-handle${isPinned ? ' is-locked' : ''}`}
                      title={isPinned ? detail.pinnedHint : detail.dragReorder}
                    >
                      <GripVertical size={16} />
                    </div>

                    <span className="admin-section-num">
                      #{String(sIndex + 1).padStart(2, '0')}
                    </span>

                    <div className="admin-section-icon">
                      <Icon size={14} />
                    </div>

                    <div className="admin-section-info">
                      <div className="admin-section-title-row">
                        <span className="admin-section-name">{sectionLabel(section.id)}</span>
                        {isPinned && <span className="admin-section-pinned-badge">{detail.pinnedBadge}</span>}
                        {section.hidden && <span className="admin-section-hidden-badge">{pages.hidden}</span>}
                        {edited > 0 && !isPinned && <span className="admin-section-changed-badge">{detail.changedBadge}</span>}
                        {missingCount > 0 && (
                          <span className="admin-section-missing-badge">
                            {detail.missingIn.replace('{n}', String(missingCount)).replace('{lang}', contentLocale.toUpperCase())}
                          </span>
                        )}
                      </div>
                      <div className="admin-section-meta-text">
                        {visualSummary
                          ? `${visualSummary} · ${edited > 0 ? detail.modifiedCount.replace('{n}', String(edited)) : detail.defaultCopy}`
                          : `${detail.fieldsCount.replace('{n}', String(fields.length))} · ${edited > 0 ? detail.modifiedCount.replace('{n}', String(edited)) : detail.defaultCopy}`}
                      </div>
                    </div>

                    <div className="admin-section-controls">
                      {/* Status text for pinned hero, or interactive switch for movable sections */}
                      {locked ? (
                        <span className="admin-badge-live" style={{ fontSize: '12px' }}>
                          {pages.visible}
                        </span>
                      ) : (
                        <label
                          className="admin-switch"
                          title={section.hidden ? detail.hiddenHint : detail.visibleHint}
                        >
                          <input
                            type="checkbox"
                            checked={!section.hidden}
                            onChange={() => {
                              toggleHidden(page.id, section.id)
                              announce(`${sectionLabel(section.id)} · ${section.hidden ? pages.visible : pages.hidden}`)
                            }}
                            aria-label={detail.toggleVisibility.replace('{name}', sectionLabel(section.id))}
                          />
                          <span className="admin-switch-slider" />
                        </label>
                      )}

                      {/* Expand / Edit Button */}
                      <button
                        type="button"
                        className={
                          expanded
                            ? 'admin-section-collapse-btn'
                            : isPinned
                              ? 'admin-hero-edit-btn'
                              : 'admin-row-edit-btn'
                        }
                        aria-expanded={expanded}
                        aria-controls={expanded ? bodyId : undefined}
                        onClick={() => toggleExpanded(section.id)}
                      >
                        {expanded ? (
                          <>
                            <ChevronUp size={13} aria-hidden="true" />
                            <span>{detail.close}</span>
                          </>
                        ) : (
                          <span>
                            {visualSummary
                              ? isVideoSection
                                ? detail.editVideos
                                : detail.editPhotos
                              : isPinned
                                ? detail.editFields
                                : detail.edit}
                          </span>
                        )}
                      </button>

                      {/* Action context menu */}
                      <AdminRowMenu
                        label={pages.actions}
                        trigger="icon"
                        items={[
                          ...(!section.pin
                            ? [
                                {
                                  key: 'up',
                                  label: pages.moveUp,
                                  disabled: index <= 0,
                                  onSelect: () => {
                                    move(page.id, section.id, -1)
                                    announce(`${sectionLabel(section.id)} · ${pages.moved}`)
                                  },
                                },
                                {
                                  key: 'down',
                                  label: pages.moveDown,
                                  disabled: index < 0 || index >= movable.length - 1,
                                  onSelect: () => {
                                    move(page.id, section.id, 1)
                                    announce(`${sectionLabel(section.id)} · ${pages.moved}`)
                                  },
                                },
                              ]
                            : []),
                          ...(!locked
                            ? [
                                {
                                  key: 'visibility',
                                  label: section.hidden ? pages.showSection : pages.hideSection,
                                  onSelect: () => {
                                    toggleHidden(page.id, section.id)
                                    announce(
                                      `${sectionLabel(section.id)} · ${section.hidden ? pages.visible : pages.hidden}`,
                                    )
                                  },
                                },
                              ]
                            : []),
                          ...(fields.length > 0
                            ? [
                                {
                                  key: 'copy',
                                  label: pages.resetFields,
                                  disabled: edited === 0,
                                  destructive: true,
                                  onSelect: () => setConfirm({ kind: 'fields', sectionId: section.id }),
                                },
                              ]
                            : []),
                          ...(!section.pin
                            ? [
                                {
                                  key: 'position',
                                  label: pages.resetOrder,
                                  destructive: true,
                                  onSelect: () => setConfirm({ kind: 'order', sectionId: section.id }),
                                },
                              ]
                            : []),
                        ]}
                      />
                    </div>
                  </div>

                  {/* Collapsed Hero Carousel Slide Preview Strip (Home only) */}
                  {!expanded && page.id === 'home' && section.id === 'hero' && (
                    <div className="admin-slides-strip">
                      {(groups.length > 0 ? groups.slice(0, 3) : []).map((grp, idx) => {
                        const imgField = leafFields([grp]).find((f) => f.role === 'image')
                        const thumbUrl = imgField ? read(imgField.path) : ''
                        return (
                          <button
                            key={grp.id}
                            type="button"
                            className="admin-slide-chip"
                            onClick={() => openSection('hero')}
                          >
                            {thumbUrl ? (
                              <img src={thumbUrl} alt="" className="admin-slide-thumb" width={24} height={24} />
                            ) : (
                              <div className="admin-slide-thumb" />
                            )}
                            <span>{groupLabel(grp, groupLabels) || detail.slideFallback.replace('{n}', String(idx + 1))}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {/* Expanded Body Editor */}
                  {expanded && (
                    <div id={bodyId} className="admin-pages-section__body">
                      {page.id === 'home' && section.id === 'hero' ? (
                        <HeroSlidesEditor {...editorProps} />
                      ) : page.id === 'home' && section.id === 'showcase' ? (
                        <ShowcaseGalleryEditor {...editorProps} />
                      ) : page.id === 'home' && section.id === 'journey' ? (
                        <JourneySectionEditor {...editorProps} />
                      ) : isVideoSection ? (
                        <VideoTestimonialsEditor
                          {...editorProps}
                          onPreviewVideo={(url) => setPlayingVideoUrl(url)}
                        />
                      ) : singleImage && singleImagePath ? (
                        <SingleMediaSpotlight
                          {...editorProps}
                          mediaLabels={copy.mediaEditor}
                          title={singleImage.title}
                          description={singleImage.description}
                          placement={sectionLabel(section.id)}
                          imagePath={singleImagePath}
                          alt={singleImage.title}
                        />
                      ) : (
                        <>
                          {visibleGroups.length > 1 && (
                            <div className="admin-pages-groups" role="tablist" aria-label={groupLabels.groupsAria}>
                              {visibleGroups.map((group, gIdx) => {
                                const tabId = `${bodyId}-tab-${group.id}`
                                return (
                                  <button
                                    key={group.id}
                                    id={tabId}
                                    type="button"
                                    role="tab"
                                    aria-selected={group === activeGroup}
                                    aria-controls={`${bodyId}-panel-${group.id}`}
                                    tabIndex={group === activeGroup ? 0 : -1}
                                    onClick={() => {
                                      blurActive()
                                      setActiveGroups((state) => ({ ...state, [groupKey]: group.id }))
                                    }}
                                    onKeyDown={(event) =>
                                      onGroupKeys(
                                        event,
                                        visibleGroups.map((item) => `${bodyId}-tab-${item.id}`),
                                        gIdx,
                                        (next) => {
                                          blurActive()
                                          setActiveGroups((state) => ({ ...state, [groupKey]: visibleGroups[next].id }))
                                        },
                                      )
                                    }
                                  >
                                    {groupLabel(group, groupLabels)}{' '}
                                    <span className="admin-pages-group__count" dir="ltr">
                                      {group.count}
                                    </span>
                                  </button>
                                )
                              })}
                            </div>
                          )}

                          {visibleGroups.length > 1 && (
                            <nav className="admin-pages-groupnav" aria-label={groupLabels.groupNavAria}>
                              <button
                                type="button"
                                disabled={groupIndex <= 0}
                                onClick={() => {
                                  const prev = visibleGroups[groupIndex - 1]
                                  if (!prev) return
                                  blurActive()
                                  setActiveGroups((state) => ({ ...state, [groupKey]: prev.id }))
                                  announce(groupLabel(prev, groupLabels))
                                }}
                              >
                                {groupLabels.prevGroup}
                              </button>
                              <span dir="ltr">
                                {groupIndex + 1} / {visibleGroups.length}
                              </span>
                              <button
                                type="button"
                                disabled={groupIndex < 0 || groupIndex >= visibleGroups.length - 1}
                                onClick={() => {
                                  const next = visibleGroups[groupIndex + 1]
                                  if (!next) return
                                  blurActive()
                                  setActiveGroups((state) => ({ ...state, [groupKey]: next.id }))
                                  announce(groupLabel(next, groupLabels))
                                }}
                              >
                                {groupLabels.nextGroup}
                              </button>
                            </nav>
                          )}

                          {activeGroup && (
                            <section
                              role="tabpanel"
                              id={`${bodyId}-panel-${activeGroup.id}`}
                              aria-labelledby={`${bodyId}-tab-${activeGroup.id}`}
                              tabIndex={0}
                              className="admin-pages-group-panel"
                            >
                              {children && children.length > 1 && (
                                <div
                                  className="admin-pages-groups admin-pages-subgroups"
                                  role="tablist"
                                  aria-label={groupLabels.groupsAria}
                                >
                                  {children.map((child, cIdx) => (
                                    <button
                                      key={child.id}
                                      id={`${bodyId}-subtab-${child.id}`}
                                      type="button"
                                      role="tab"
                                      aria-selected={child === activeChild}
                                      tabIndex={child === activeChild ? 0 : -1}
                                      onClick={() => {
                                        blurActive()
                                        setActiveSubGroups((state) => ({ ...state, [subKey]: child.id }))
                                      }}
                                      onKeyDown={(event) =>
                                        onGroupKeys(
                                          event,
                                          children.map((item) => `${bodyId}-subtab-${item.id}`),
                                          cIdx,
                                          (next) => {
                                            blurActive()
                                            setActiveSubGroups((state) => ({ ...state, [subKey]: children[next].id }))
                                          },
                                        )
                                      }
                                    >
                                      {groupLabel(child, groupLabels)}{' '}
                                      <span className="admin-pages-group__count" dir="ltr">
                                        {child.count}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              )}

                              <div className="admin-copy-grid">
                                {panelFields.map((field) => {
                                  const caption = fieldCaption(field, read)
                                  return (
                                    <div key={field.path}>
                                      {caption && <p className="admin-pages-group">{caption}</p>}
                                      <CopyField
                                        field={field}
                                        contentLocale={contentLocale}
                                        role={fieldLabels.roles[field.role]}
                                        labels={{
                                          modified: fieldLabels.modified,
                                          choose: fieldLabels.chooseImage,
                                          invalidUrl: fieldLabels.invalidUrl,
                                          original: fieldLabels.reset,
                                          revert: fieldLabels.revert,
                                        }}
                                        onCommit={() => announce(`${sectionLabel(section.id)} · ${fieldLabels.modified}`)}
                                        onReset={(path) => {
                                          clearField(contentLocale, path)
                                          announce(`${sectionLabel(section.id)} · ${fieldLabels.reset}`)
                                        }}
                                        onBrowse={(path) => setBrowsePath(path)}
                                      />
                                    </div>
                                  )
                                })}
                              </div>
                            </section>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      </div>

      <AdminMediaPicker
        open={browsePath !== null}
        onClose={() => setBrowsePath(null)}
        onPick={(url) => {
          if (browsePath) {
            // The library holds the same hero photo at a smaller size; picking
            // it means "use the original again", not "store a second copy".
            if (sameImageSource(url, landingImageDefault(contentLocale, browsePath))) {
              clearField(contentLocale, browsePath)
              announce(`${fieldLabels.library} · ${fieldLabels.reset}`)
            } else {
              setField(contentLocale, browsePath, url)
              announce(`${fieldLabels.library} · ${fieldLabels.modified}`)
            }
          }
          setBrowsePath(null)
        }}
        currentUrl={browsePath ? resolveLandingImage(overrides ?? {}, browsePath, contentLocale) : undefined}
        defaultUrl={browsePath ? landingImageDefault(contentLocale, browsePath) : undefined}
        labels={{
          title: fieldLabels.library,
          search: copy.mediaLibrary.search,
          allFolders: copy.mediaLibrary.allFolders,
          folder: copy.mediaLibrary.folder,
          use: fieldLabels.useImage,
          close: copy.manager.close,
          empty: copy.mediaLibrary.empty,
          upload: copy.mediaLibrary.upload,
          uploadHint: copy.mediaLibrary.uploadHint,
          uploadError: copy.mediaLibrary.uploadError,
          uploading: copy.mediaLibrary.uploading,
          current: copy.mediaLibrary.currentPhoto,
          original: copy.mediaLibrary.originalPhoto,
          delete: copy.mediaLibrary.delete,
          confirmDelete: copy.mediaLibrary.confirmDeleteImage,
          confirmDeleteInUse: copy.mediaLibrary.confirmDeleteInUse,
          cancel: copy.manager.cancel,
          removed: copy.mediaLibrary.removed,
        }}
      />

      <Modal open={confirm !== null} onClose={() => setConfirm(null)} title={confirmTitle} closeLabel={copy.manager.close}>
        <div className="admin-pages-confirm">
          <button type="button" className="button button-outline" onClick={() => setConfirm(null)}>
            {pages.cancel}
          </button>
          <button type="button" className="button button-primary" onClick={runReset}>
            {pages.confirm}
          </button>
        </div>
      </Modal>

      {/* Video Preview Modal in Admin */}
      <Modal
        open={playingVideoUrl !== null}
        onClose={() => setPlayingVideoUrl(null)}
        title={detail.videoPreviewTitle}
        closeLabel={copy.manager.close}
      >
        <div className="admin-video-modal-preview">
          {playingVideoId && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${playingVideoId}?autoplay=1`}
              title={detail.videoPreviewFrame}
              className="admin-video-iframe"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </Modal>
    </main>
  )
}
