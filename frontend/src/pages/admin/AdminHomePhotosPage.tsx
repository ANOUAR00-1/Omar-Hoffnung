import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Image as ImageIcon, RotateCcw } from 'lucide-react'
import type { Locale } from '../../data/content'
import { getAdminCopy } from '../../data/adminCopy'
import { landingFieldDefault, landingImageDefault, resolveLandingImage } from '../../lib/landingResolver'
import { sameImageSource } from '../../lib/imageLink'
import { AdminMediaPicker } from '../../components/admin/AdminMediaPicker'
import { AdminRowMenu, type RowMenuItem } from '../../components/admin/AdminPrimitives'
import { Modal } from '../../components/ui'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { useLandingContent } from '../../store/landingContent'

const LOCALES: Locale[] = ['fr', 'en', 'ar']
const LOCALE_NAMES: Record<Locale, string> = { fr: 'Français', en: 'English', ar: 'العربية' }

type PhotoField = {
  path: string
  label: string
  hint: string
  placeholder: string
  multiline?: boolean
}

type PhotoTile = {
  key: string
  group: 'hero' | 'showcase' | 'journey'
  path: string
  name: string
  subtitle: string
  caption: string
  fields: PhotoField[]
  /** Position inside its reorderable group (hero slides, journey steps). */
  moveIndex?: number
  moveLength?: number
  wide?: boolean
}

function shortLocale(language: string): Locale {
  const short = language.split('-')[0] as Locale
  return short === 'fr' || short === 'en' || short === 'ar' ? short : 'fr'
}

/**
 * The home page's photos on one screen: three groups of big previews, one
 * "Change photo" button per photo, and a small options menu for captions,
 * ordering and restoring the original.
 *
 * Images are written to every content locale at once, because the public home
 * page resolves its photos per visitor language: editing only the console
 * language would leave English and Arabic visitors looking at old photos.
 */
export function AdminHomePhotosPage() {
  const consoleLocale = useAdminLocaleValue()
  const copy = getAdminCopy(consoleLocale)
  const p = copy.photos
  const m = copy.mediaEditor
  const previewLocale = shortLocale(consoleLocale)

  const overrides = useLandingContent((state) => state.overrides)
  const setField = useLandingContent((state) => state.setField)
  const clearField = useLandingContent((state) => state.clearField)

  const [pickerTarget, setPickerTarget] = useState<PhotoTile | null>(null)
  const [editTarget, setEditTarget] = useState<PhotoTile | null>(null)
  const [dialogLocale, setDialogLocale] = useState<Locale>(previewLocale)
  const [dialogValues, setDialogValues] = useState<Record<string, string>>({})
  const [announcement, setAnnouncement] = useState({ text: '', seq: 0 })
  const announce = (text: string) => setAnnouncement((prev) => ({ text, seq: prev.seq + 1 }))

  const imageOf = (tile: PhotoTile) => resolveLandingImage(overrides[previewLocale] ?? {}, tile.path, previewLocale)
  const textOf = (locale: Locale, path: string) => overrides[locale]?.[path] || landingFieldDefault(locale, path)
  const imageModified = (path: string) => LOCALES.some((locale) => Boolean(overrides[locale]?.[path]))
  const textModified = (fields: PhotoField[]) =>
    fields.some((field) => LOCALES.some((locale) => Boolean(overrides[locale]?.[field.path])))

  const { heroTiles, showcaseTiles, journeyTiles } = useMemo(() => {
    const hero: PhotoTile[] = [0, 1, 2].map((index) => {
      const altPath = `hero.${index}.imageAlt`
      return {
        key: `hero-${index}`,
        group: 'hero',
        path: `hero.${index}.image`,
        name: `${m.slide} ${index + 1}`,
        subtitle: p.heroNames[index],
        caption: '',
        fields: [
          {
            path: altPath,
            label: p.altText,
            hint: p.altHint,
            placeholder: landingFieldDefault(previewLocale, altPath),
            multiline: true,
          },
        ],
        moveIndex: index,
        moveLength: 3,
      }
    })

    const showcaseText: {
      captionPath?: string
      captionLabel?: string
      altPath: string
    }[] = [
      { captionPath: 'l.home.showcaseImg1', captionLabel: m.caption, altPath: 'l.home.showcaseImg1Alt' },
      { captionPath: 'l.home.showcaseImg2Badge', captionLabel: m.badge, altPath: 'l.home.showcaseImg2Alt' },
      { altPath: 'l.home.showcaseImg3Alt' },
      { captionPath: 'l.home.showcaseImg4', captionLabel: m.caption, altPath: 'l.home.showcaseImg4Alt' },
    ]

    const showcase: PhotoTile[] = showcaseText.map((entry, index) => {
      const fields: PhotoField[] = []
      if (entry.captionPath && entry.captionLabel) {
        fields.push({
          path: entry.captionPath,
          label: entry.captionLabel,
          hint: p.captionHint,
          placeholder: landingFieldDefault(previewLocale, entry.captionPath),
        })
      }
      fields.push({
        path: entry.altPath,
        label: p.altText,
        hint: p.altHint,
        placeholder: landingFieldDefault(previewLocale, entry.altPath),
        multiline: true,
      })
      return {
        key: `showcase-${index}`,
        group: 'showcase',
        path: `img.showcase.${index}`,
        name: m.showcaseNames[index],
        subtitle: '',
        caption: entry.captionPath ? textOf(previewLocale, entry.captionPath) : '',
        fields,
      }
    })

    const journey: PhotoTile[] = [
      {
        key: 'journey-main',
        group: 'journey',
        path: 'img.journey.main',
        name: p.mainPhoto,
        subtitle: '',
        caption: '',
        fields: [],
        wide: true,
      },
      ...([0, 1, 2, 3].map((index) => ({
        key: `journey-${index}`,
        group: 'journey',
        path: `img.journey.${index}`,
        name: `${m.journeyStep} ${index + 1}`,
        subtitle: m.journeyStepCaptions[index],
        caption: '',
        fields: [],
        moveIndex: index,
        moveLength: 4,
      })) as PhotoTile[]),
    ]

    return { heroTiles: hero, showcaseTiles: showcase, journeyTiles: journey }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m, p, previewLocale, overrides])

  // Writing a slot back to its original photo clears the override instead of
  // storing a copy of the default, so the tile stops reading as "modified".
  // The library's copy of a hero photo is the same picture at a smaller size,
  // so identity (not the exact link) decides whether the original is back.
  const writeImage = (locale: Locale, path: string, url: string) => {
    const store = useLandingContent.getState()
    if (sameImageSource(url, landingImageDefault(locale, path))) store.clearField(locale, path)
    else store.setField(locale, path, url)
  }

  const setImageEverywhere = (path: string, url: string) => {
    for (const locale of LOCALES) writeImage(locale, path, url)
  }

  const restoreImage = (tile: PhotoTile) => {
    for (const locale of LOCALES) clearField(locale, tile.path)
    announce(`${tile.name} · ${p.restored}`)
  }

  const moveTile = (tile: PhotoTile, delta: -1 | 1) => {
    if (tile.moveIndex === undefined || tile.moveLength === undefined) return
    const target = tile.moveIndex + delta
    if (target < 0 || target >= tile.moveLength) return
    const pathAt = (index: number) =>
      tile.group === 'hero' ? `hero.${index}.image` : `img.journey.${index}`
    const pathA = pathAt(tile.moveIndex)
    const pathB = pathAt(target)
    const store = useLandingContent.getState()
    for (const locale of LOCALES) {
      const urlA = resolveLandingImage(store.overrides[locale] ?? {}, pathA, locale)
      const urlB = resolveLandingImage(store.overrides[locale] ?? {}, pathB, locale)
      writeImage(locale, pathA, urlB)
      writeImage(locale, pathB, urlA)
    }
    announce(`${tile.name} · ${p.moved}`)
  }

  const readDialogValues = (tile: PhotoTile, locale: Locale) =>
    Object.fromEntries(tile.fields.map((field) => [field.path, textOf(locale, field.path)]))

  const openDialog = (tile: PhotoTile) => {
    setEditTarget(tile)
    setDialogLocale(previewLocale)
    setDialogValues(readDialogValues(tile, previewLocale))
    setPickerTarget(null)
  }

  const switchDialogLocale = (locale: Locale) => {
    if (!editTarget) return
    setDialogLocale(locale)
    setDialogValues(readDialogValues(editTarget, locale))
  }

  const resetDialogField = (field: PhotoField) => {
    setDialogValues((values) => ({ ...values, [field.path]: '' }))
  }

  const saveDialog = () => {
    if (!editTarget) return
    for (const field of editTarget.fields) {
      const value = (dialogValues[field.path] ?? '').trim()
      const fallback = landingFieldDefault(dialogLocale, field.path).trim()
      if (!value || value === fallback) clearField(dialogLocale, field.path)
      else setField(dialogLocale, field.path, value)
    }
    announce(`${editTarget.name} · ${p.captionsSaved}`)
    setEditTarget(null)
  }

  const renderTile = (tile: PhotoTile) => {
    const url = imageOf(tile)
    const changed = imageModified(tile.path) || textModified(tile.fields)
    const imageChanged = imageModified(tile.path)
    const altField = tile.fields.find((field) => field.label === p.altText)
    const altText = altField ? textOf(previewLocale, altField.path) : ''
    const alt = tile.caption || altText || tile.name
    const items: RowMenuItem[] = []
    if (tile.fields.length > 0) {
      items.push({ key: 'caption', label: p.dialogTitle, onSelect: () => openDialog(tile) })
    }
    if (tile.moveIndex !== undefined && tile.moveLength !== undefined) {
      items.push(
        {
          key: 'before',
          label: p.moveBefore,
          disabled: tile.moveIndex === 0,
          onSelect: () => moveTile(tile, -1),
        },
        {
          key: 'after',
          label: p.moveAfter,
          disabled: tile.moveIndex === tile.moveLength - 1,
          onSelect: () => moveTile(tile, 1),
        },
      )
    }
    items.push({
      key: 'restore',
      label: p.restore,
      destructive: true,
      disabled: !imageChanged,
      onSelect: () => restoreImage(tile),
    })

    return (
      <article className={`admin-photo-tile${tile.wide ? ' is-wide' : ''}`} key={tile.key}>
        <div className="admin-photo-tile__frame">
          {url ? (
            <img src={url} alt={alt} loading="lazy" decoding="async" width={640} height={360} />
          ) : (
            <div className="admin-photo-tile__empty">
              <ImageIcon size={22} aria-hidden="true" />
              <span>{m.noImage}</span>
            </div>
          )}
          {changed && <span className="admin-photo-tile__badge">{p.modified}</span>}
        </div>

        <div className="admin-photo-tile__body">
          <div className="admin-photo-tile__text">
            <h3>{tile.name}</h3>
            {tile.subtitle && <p>{tile.subtitle}</p>}
            {tile.caption && <p className="admin-photo-tile__caption">« {tile.caption} »</p>}
          </div>
          <div className="admin-photo-tile__actions">
            <button
              type="button"
              className="button button-outline admin-photo-tile__change"
              onClick={() => setPickerTarget(tile)}
              aria-label={`${p.changePhoto} — ${tile.name}`}
            >
              <ImageIcon size={14} aria-hidden="true" />
              <span>{p.changePhoto}</span>
            </button>
            <AdminRowMenu
              trigger="icon"
              label={p.actionsAria.replace('{name}', tile.name)}
              items={items}
            />
          </div>
        </div>
      </article>
    )
  }

  return (
    <main className="admin-page admin-photos-page">
      <header className="admin-page-heading">
        <div>
          <h1>{p.title}</h1>
          <p>{p.intro}</p>
        </div>
        <div className="admin-page-actions">
          <Link to="/" target="_blank" rel="noreferrer" className="button button-outline">
            <ExternalLink size={14} aria-hidden="true" />
            <span>{copy.pages.openPage}</span>
          </Link>
        </div>
      </header>

      <p className="admin-notice admin-photos-note">{p.languageNote}</p>

      <p key={announcement.seq} className="visually-hidden" role="status" aria-live="polite">
        {announcement.text}
      </p>

      <section className="admin-photo-group" aria-labelledby="photos-hero">
        <div className="admin-photo-group__head">
          <h2 id="photos-hero">{p.groupHero}</h2>
          <p>{p.groupHeroHint}</p>
        </div>
        <div className="admin-photo-grid admin-photo-grid--3">{heroTiles.map(renderTile)}</div>
      </section>

      <section className="admin-photo-group" aria-labelledby="photos-showcase">
        <div className="admin-photo-group__head">
          <h2 id="photos-showcase">{p.groupShowcase}</h2>
          <p>{p.groupShowcaseHint}</p>
        </div>
        <div className="admin-photo-grid admin-photo-grid--2">{showcaseTiles.map(renderTile)}</div>
      </section>

      <section className="admin-photo-group" aria-labelledby="photos-journey">
        <div className="admin-photo-group__head">
          <h2 id="photos-journey">{p.groupJourney}</h2>
          <p>{p.groupJourneyHint}</p>
        </div>
        <div className="admin-photo-grid admin-photo-grid--journey">{journeyTiles.map(renderTile)}</div>
      </section>

      <AdminMediaPicker
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onPick={(url) => {
          if (pickerTarget) {
            setImageEverywhere(pickerTarget.path, url)
            announce(`${pickerTarget.name} · ${p.updated} · ${p.allLocales}`)
          }
          setPickerTarget(null)
        }}
        currentUrl={pickerTarget ? imageOf(pickerTarget) : undefined}
        defaultUrl={pickerTarget ? landingImageDefault(previewLocale, pickerTarget.path) : undefined}
        labels={{
          title: pickerTarget ? `${p.changePhoto} — ${pickerTarget.name}` : p.changePhoto,
          search: copy.mediaLibrary.search,
          allFolders: copy.mediaLibrary.allFolders,
          folder: copy.mediaLibrary.folder,
          use: copy.landing.useImage,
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

      <Modal
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
        title={editTarget ? `${p.dialogTitle} — ${editTarget.name}` : p.dialogTitle}
        closeLabel={copy.manager.close}
      >
        {editTarget && (
          <div className="admin-photo-dialog">
            <label className="admin-photo-dialog__lang">
              <span>{copy.landing.language}</span>
              <select value={dialogLocale} onChange={(event) => switchDialogLocale(event.target.value as Locale)}>
                {LOCALES.map((locale) => (
                  <option key={locale} value={locale}>{LOCALE_NAMES[locale]}</option>
                ))}
              </select>
            </label>

            {editTarget.fields.map((field) => {
              const inputId = `photo-field-${field.path.replace(/\./g, '-')}`
              const overridden = Boolean(overrides[dialogLocale]?.[field.path])
              return (
                <div className="admin-photo-dialog__field" key={field.path}>
                  <div className="admin-photo-dialog__labelrow">
                    <label htmlFor={inputId}>{field.label}</label>
                    {overridden && (
                      <button
                        type="button"
                        className="admin-photo-dialog__reset"
                        onClick={() => resetDialogField(field)}
                      >
                        <RotateCcw size={12} aria-hidden="true" />
                        <span>{copy.landing.reset}</span>
                      </button>
                    )}
                  </div>
                  {field.multiline ? (
                    <textarea
                      id={inputId}
                      rows={2}
                      value={dialogValues[field.path] ?? ''}
                      placeholder={field.placeholder}
                      onChange={(event) =>
                        setDialogValues((values) => ({ ...values, [field.path]: event.target.value }))
                      }
                    />
                  ) : (
                    <input
                      id={inputId}
                      type="text"
                      value={dialogValues[field.path] ?? ''}
                      placeholder={field.placeholder}
                      onChange={(event) =>
                        setDialogValues((values) => ({ ...values, [field.path]: event.target.value }))
                      }
                    />
                  )}
                  <p className="admin-photo-dialog__hint">{field.hint}</p>
                </div>
              )
            })}

            <div className="admin-photo-dialog__actions">
              <button type="button" className="button button-outline" onClick={() => setEditTarget(null)}>
                {p.cancel}
              </button>
              <button type="button" className="button button-primary" onClick={saveDialog}>
                {p.save}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  )
}
