import { useEffect, useId, useRef, useState, type DragEvent } from 'react'
import { FolderOpen, Image as ImageIcon, Play, RotateCcw, Upload } from 'lucide-react'
import type { Locale } from '../../data/content'
import type { AdminCopy } from '../../data/adminCopy'
import { readImageFile } from '../../lib/imageUpload'
import { youtubeVideoId } from '../../lib/youtube'
import { useMediaLibrary } from '../../store/mediaLibrary'
import { Modal } from '../ui'
import { AdminRowMenu, type RowMenuItem } from './AdminPrimitives'

type MediaLabels = AdminCopy['mediaEditor']

export type SectionEditorBaseProps = {
  contentLocale: Locale
  overrides: Record<string, string>
  read: (path: string) => string
  setField: (locale: Locale, path: string, value: string) => void
  clearField: (locale: Locale, path: string) => void
  onBrowse: (path: string) => void
  announce: (text: string) => void
  resetLabel: string
  modifiedLabel: string
  mediaLabels: MediaLabels
}

/**
 * Turns a picked file into a publishable image, files it in the media library
 * and hands the URL back. Uploads used to be `URL.createObjectURL` blobs, which
 * broke as soon as the page reloaded or the content was published.
 */
function useLibraryUpload(mediaLabels: MediaLabels, announce: (text: string) => void) {
  const addEntry = useMediaLibrary((state) => state.addEntry)
  const [uploading, setUploading] = useState(false)

  const upload = async (file: File, apply: (url: string) => void, label: string) => {
    setUploading(true)
    try {
      const image = await readImageFile(file)
      addEntry({ url: image.url, alt: image.alt || label, folder: 'uploads' })
      apply(image.url)
      announce(`${label} · ${mediaLabels.uploaded}`)
    } catch {
      announce(mediaLabels.uploadError)
    } finally {
      setUploading(false)
    }
  }

  return { uploading, upload }
}

/** Shared drag-and-drop capable 16:9 / 16:10 image preview frame. */
function ImageDropPreview({
  src,
  alt,
  aspect = '16 / 9',
  labels,
  onUploadFile,
  children,
}: {
  src: string
  alt: string
  aspect?: '16 / 9' | '16 / 10'
  labels: Pick<MediaLabels, 'noImage' | 'dropReplace'>
  onUploadFile: (file: File) => void
  children?: React.ReactNode
}) {
  const [dragging, setDragging] = useState(false)

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    if (!dragging) setDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragging(false)
    }
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) {
      onUploadFile(file)
    }
  }

  return (
    <div
      className={`admin-media-frame${dragging ? ' is-drag-over' : ''}`}
      style={{ aspectRatio: aspect }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {src ? (
        <img src={src} alt={alt} className="admin-media-frame-img" width={640} height={360} />
      ) : (
        <div className="admin-media-frame-empty">
          <ImageIcon size={20} strokeWidth={1.6} aria-hidden="true" />
          <span>{labels.noImage}</span>
        </div>
      )}
      {dragging && (
        <div className="admin-media-drop-overlay">
          <Upload size={18} aria-hidden="true" />
          <span>{labels.dropReplace}</span>
        </div>
      )}
      {children}
    </div>
  )
}

/** Compact header reset + modified status cluster so card footers never overflow. */
function CardStatusActions({
  modified,
  onReset,
  resetLabel,
  modifiedLabel,
}: {
  modified: boolean
  onReset: () => void
  resetLabel: string
  modifiedLabel: string
}) {
  if (!modified) return null
  return (
    <div className="admin-media-card-status">
      <span className="admin-media-modified-dot">{modifiedLabel}</span>
      <button
        type="button"
        className="admin-media-reset-chip"
        onClick={onReset}
        title={resetLabel}
        aria-label={resetLabel}
      >
        <RotateCcw size={13} aria-hidden="true" />
      </button>
    </div>
  )
}

/** Uniform 50/50 footer action row: Library + local upload. */
function PhotoActionRow({
  onBrowse,
  onUploadFile,
  uploading,
  browseText,
  uploadText,
  uploadingText,
  busyLabel,
}: {
  onBrowse: () => void
  onUploadFile: (file: File) => void
  uploading: boolean
  browseText: string
  uploadText: string
  uploadingText: string
  busyLabel: string
}) {
  return (
    <div className="admin-media-actions">
      <button type="button" className="admin-media-btn" onClick={onBrowse}>
        <FolderOpen size={13} aria-hidden="true" />
        <span>{browseText}</span>
      </button>
      <label
        className="admin-media-btn admin-media-btn--upload"
        aria-busy={uploading || undefined}
        aria-label={busyLabel}
      >
        <Upload size={13} aria-hidden="true" />
        <span>{uploading ? uploadingText : uploadText}</span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="admin-sr-file-input"
          disabled={uploading}
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) onUploadFile(file)
          }}
        />
      </label>
    </div>
  )
}

/** Pattern A: Horizontal split spotlight for single-image sections (no lonely left card). */
export function SingleMediaSpotlight({
  title,
  description,
  placement,
  imagePath,
  alt,
  contentLocale,
  overrides,
  read,
  setField,
  clearField,
  onBrowse,
  announce,
  resetLabel,
  mediaLabels,
}: SectionEditorBaseProps & {
  title: string
  description: string
  placement: string
  imagePath: string
  alt: string
}) {
  const m = mediaLabels
  const currentVal = read(imagePath)
  const isModified = Boolean(overrides[imagePath])
  const { uploading, upload } = useLibraryUpload(m, announce)

  const uploadImage = (file: File) => {
    void upload(file, (url) => setField(contentLocale, imagePath, url), title)
  }

  return (
    <div className="admin-spotlight-card">
      <div className="admin-spotlight-preview">
        <ImageDropPreview src={currentVal} alt={alt} aspect="16 / 10" labels={m} onUploadFile={uploadImage} />
      </div>

      <div className="admin-spotlight-body">
        <div className="admin-spotlight-badges">
          <span className="admin-spotlight-placement">{placement}</span>
          {isModified && <span className="admin-media-modified-dot">{m.modified}</span>}
        </div>

        <div className="admin-spotlight-copy">
          <h3 className="admin-spotlight-title">{title}</h3>
          <p className="admin-spotlight-desc">{description}</p>
        </div>

        <div className="admin-spotlight-actions">
          <button
            type="button"
            className="admin-media-btn admin-media-btn--primary"
            onClick={() => onBrowse(imagePath)}
          >
            <FolderOpen size={14} aria-hidden="true" />
            <span>{m.chooseLibrary}</span>
          </button>

          <label className="admin-media-btn admin-media-btn--upload" aria-busy={uploading || undefined}>
            <Upload size={14} aria-hidden="true" />
            <span>{uploading ? m.uploading : m.uploadPhoto}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="admin-sr-file-input"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) uploadImage(file)
              }}
            />
          </label>

          {isModified && (
            <button
              type="button"
              className="admin-media-btn admin-media-btn--ghost"
              onClick={() => {
                clearField(contentLocale, imagePath)
                announce(`${title} · ${resetLabel}`)
              }}
              title={resetLabel}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{m.resetDefault}</span>
            </button>
          )}
        </div>

        <p className="admin-spotlight-hint">{m.hint}</p>
      </div>
    </div>
  )
}

/** Pattern B: 3-column Hero Carousel Slide editor (Home hero). */
export function HeroSlidesEditor(props: SectionEditorBaseProps) {
  const { contentLocale, overrides, read, setField, clearField, onBrowse, announce, resetLabel, modifiedLabel, mediaLabels } =
    props
  const m = mediaLabels
  const { uploading, upload } = useLibraryUpload(m, announce)

  return (
    <div className="admin-media-section">
      <p className="admin-media-drawer-note">{m.heroNote}</p>

      <div className="admin-media-grid-3">
        {[0, 1, 2].map((slideIdx) => {
          const path = `hero.${slideIdx}.image`
          const currentVal = read(path)
          const isModified = Boolean(overrides[path])
          const slideName = `${m.slide} ${slideIdx + 1}`

          const uploadImage = (file: File) => {
            void upload(file, (url) => setField(contentLocale, path, url), slideName)
          }

          return (
            <div className="admin-media-card" key={path}>
              <div className="admin-media-card-head">
                <span className="admin-media-card-title">{slideName}</span>
                <CardStatusActions
                  modified={isModified}
                  modifiedLabel={modifiedLabel}
                  resetLabel={resetLabel}
                  onReset={() => {
                    clearField(contentLocale, path)
                    announce(`${slideName} · ${resetLabel}`)
                  }}
                />
              </div>

              <ImageDropPreview
                src={currentVal}
                alt={slideName}
                aspect="16 / 9"
                labels={m}
                onUploadFile={uploadImage}
              />

              <PhotoActionRow
                onBrowse={() => onBrowse(path)}
                onUploadFile={uploadImage}
                uploading={uploading}
                browseText={m.library}
                uploadText={m.upload}
                uploadingText={m.uploading}
                busyLabel={m.uploadPhoto}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Pattern C1: Balanced 2x2 grid for "The School in Pictures" (no orphan 4th card). */
const SHOWCASE_CARDS = [
  { imgPath: 'img.showcase.0', labelPath: 'l.home.showcaseImg1', labelKind: 'caption' },
  { imgPath: 'img.showcase.1', labelPath: 'l.home.showcaseImg2Badge', labelKind: 'badge' },
  { imgPath: 'img.showcase.2', labelPath: null, labelKind: null },
  { imgPath: 'img.showcase.3', labelPath: 'l.home.showcaseImg4', labelKind: 'caption' },
] as const

export function ShowcaseGalleryEditor(props: SectionEditorBaseProps) {
  const { contentLocale, overrides, read, setField, clearField, onBrowse, announce, resetLabel, modifiedLabel, mediaLabels } =
    props
  const m = mediaLabels
  const { uploading, upload } = useLibraryUpload(m, announce)
  const uid = useId()

  return (
    <div className="admin-media-section">
      <p className="admin-media-drawer-note">{m.showcaseNote}</p>

      <div className="admin-media-grid-4">
        {SHOWCASE_CARDS.map((card, index) => {
          const imgVal = read(card.imgPath)
          const labelVal = card.labelPath ? read(card.labelPath) : ''
          const name = m.showcaseNames[index]
          const isModified =
            Boolean(overrides[card.imgPath]) || Boolean(card.labelPath && overrides[card.labelPath])

          const uploadImage = (file: File) => {
            void upload(file, (url) => setField(contentLocale, card.imgPath, url), name)
          }

          return (
            <div className="admin-media-card" key={card.imgPath}>
              <div className="admin-media-card-head">
                <div className="admin-media-card-title-wrap">
                  <span className="admin-media-card-index" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="admin-media-card-title">{name}</span>
                </div>
                <CardStatusActions
                  modified={isModified}
                  modifiedLabel={modifiedLabel}
                  resetLabel={resetLabel}
                  onReset={() => {
                    clearField(contentLocale, card.imgPath)
                    if (card.labelPath) clearField(contentLocale, card.labelPath)
                    announce(`${name} · ${resetLabel}`)
                  }}
                />
              </div>

              <div className="admin-media-frame-host">
                <ImageDropPreview src={imgVal} alt={name} aspect="16 / 9" labels={m} onUploadFile={uploadImage} />
                <span className="admin-media-frame-tag">{m.showcaseSlots[index]}</span>
              </div>

              <div className="admin-media-card-foot">
                <div className="admin-media-field-slot">
                  {card.labelPath ? (
                    <div className="admin-media-input-group">
                      <label className="admin-media-input-label" htmlFor={`${uid}-showcase-${index}`}>
                        {card.labelKind === 'badge' ? m.badge : m.caption}
                      </label>
                      <input
                        id={`${uid}-showcase-${index}`}
                        type="text"
                        className="admin-media-input"
                        value={labelVal}
                        onChange={(e) => {
                          setField(contentLocale, card.labelPath, e.target.value)
                          announce(`${name} · ${modifiedLabel}`)
                        }}
                        placeholder={
                          card.labelKind === 'badge' ? m.badgePlaceholder : m.captionPlaceholder
                        }
                      />
                    </div>
                  ) : (
                    <div className="admin-media-photo-only-note">{m.photoOnly}</div>
                  )}
                </div>

                <PhotoActionRow
                  onBrowse={() => onBrowse(card.imgPath)}
                  onUploadFile={uploadImage}
                  uploading={uploading}
                  browseText={m.library}
                  uploadText={m.upload}
                  uploadingText={m.uploading}
                  busyLabel={m.uploadPhoto}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Pattern C2: Journey section (Main Spotlight + balanced 2x2 Step Photos). */
export function JourneySectionEditor(props: SectionEditorBaseProps) {
  const { contentLocale, overrides, read, setField, clearField, onBrowse, announce, resetLabel, modifiedLabel, mediaLabels } =
    props
  const m = mediaLabels
  const { uploading, upload } = useLibraryUpload(m, announce)

  return (
    <div className="admin-media-section admin-journey-stack">
      <SingleMediaSpotlight
        {...props}
        title={m.journeyMainTitle}
        description={m.journeyMainDesc}
        placement={m.journeyMainPlacement}
        imagePath="img.journey.main"
        alt={m.journeyMainAlt}
      />

      <div className="admin-journey-steps-block">
        <div className="admin-media-section-head">
          <div>
            <h3 className="admin-media-section-title">{m.journeyStepsTitle}</h3>
            <p className="admin-media-section-sub">{m.journeyStepsSub}</p>
          </div>
          <span className="admin-media-count-pill">{m.journeyStepsCount}</span>
        </div>

        <div className="admin-media-grid-4">
          {[0, 1, 2, 3].map((stepIdx) => {
            const path = `img.journey.${stepIdx}`
            const currentVal = read(path)
            const isModified = Boolean(overrides[path])
            const stepName = `${m.journeyStep} ${stepIdx + 1}`
            const caption = m.journeyStepCaptions[stepIdx]

            const uploadImage = (file: File) => {
              void upload(file, (url) => setField(contentLocale, path, url), stepName)
            }

            return (
              <div className="admin-media-card" key={path}>
                <div className="admin-media-card-head">
                  <div className="admin-media-card-title-wrap">
                    <span className="admin-media-card-title">{stepName}</span>
                    <span className="admin-media-slot-chip">{caption}</span>
                  </div>
                  <CardStatusActions
                    modified={isModified}
                    modifiedLabel={modifiedLabel}
                    resetLabel={resetLabel}
                    onReset={() => {
                      clearField(contentLocale, path)
                      announce(`${stepName} · ${resetLabel}`)
                    }}
                  />
                </div>

                <ImageDropPreview
                  src={currentVal}
                  alt={`${stepName} — ${caption}`}
                  aspect="16 / 9"
                  labels={m}
                  onUploadFile={uploadImage}
                />

                <PhotoActionRow
                  onBrowse={() => onBrowse(path)}
                  onUploadFile={uploadImage}
                  uploading={uploading}
                  browseText={m.library}
                  uploadText={m.upload}
                  uploadingText={m.uploading}
                  busyLabel={m.uploadPhoto}
                />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** Pattern D: Video testimonials as a short list; each row opens a dialog to edit it. */
export function VideoTestimonialsEditor(
  props: SectionEditorBaseProps & { onPreviewVideo: (url: string) => void },
) {
  const {
    contentLocale,
    overrides,
    read,
    setField,
    clearField,
    onBrowse,
    announce,
    resetLabel,
    modifiedLabel,
    mediaLabels,
    onPreviewVideo,
  } = props
  const m = mediaLabels
  const { uploading, upload } = useLibraryUpload(m, announce)
  const [editing, setEditing] = useState<number | null>(null)
  const baseId = useId()
  const editTriggerRef = useRef<HTMLButtonElement | null>(null)
  const wasEditingRef = useRef(false)

  // The dialog unmounts on close, so browsers cannot restore focus to the
  // button that opened it; put focus back on that row's "Modifier" button.
  useEffect(() => {
    if (editing !== null) {
      wasEditingRef.current = true
      return
    }
    if (wasEditingRef.current) {
      wasEditingRef.current = false
      editTriggerRef.current?.focus()
    }
  }, [editing])

  const pathsFor = (index: number) => ({
    name: `v.entries.${index}.name`,
    level: `v.entries.${index}.level`,
    video: `v.entries.${index}.youtubeId`,
    thumb: `img.video.${index}`,
  })

  const nameFor = (index: number) => {
    const name = read(pathsFor(index).name).trim()
    return name || `${m.studentFallback} ${index + 1}`
  }

  const restore = (index: number) => {
    const paths = pathsFor(index)
    clearField(contentLocale, paths.name)
    clearField(contentLocale, paths.level)
    clearField(contentLocale, paths.video)
    clearField(contentLocale, paths.thumb)
    announce(`${nameFor(index)} · ${m.videoRestored}`)
  }

  const editIndex = editing
  const editPaths = editIndex !== null ? pathsFor(editIndex) : null
  const editNameVal = editPaths ? read(editPaths.name) : ''
  const editLevelVal = editPaths ? read(editPaths.level) : ''
  const editVideoVal = editPaths ? read(editPaths.video) : ''
  const editThumbVal = editPaths ? read(editPaths.thumb) : ''
  const editDisplayName = editIndex !== null ? nameFor(editIndex) : ''
  const editHasVideo = youtubeVideoId(editVideoVal) !== ''

  return (
    <div className="admin-media-section admin-video-editor">
      <p className="admin-media-drawer-note">{m.videoNote}</p>

      <ul className="admin-video-list">
        {[0, 1, 2, 3].map((vIdx) => {
          const paths = pathsFor(vIdx)
          const nameVal = read(paths.name).trim()
          const levelVal = read(paths.level).trim()
          const videoVal = read(paths.video)
          const thumbVal = read(paths.thumb)
          const hasVideo = youtubeVideoId(videoVal) !== ''
          const isModified = Boolean(
            overrides[paths.name] || overrides[paths.level] || overrides[paths.video] || overrides[paths.thumb],
          )
          const displayName = nameVal || `${m.studentFallback} ${vIdx + 1}`
          const items: RowMenuItem[] = [
            ...(hasVideo
              ? [{ key: 'play', label: m.testPlay, onSelect: () => onPreviewVideo(videoVal) }]
              : []),
            {
              key: 'restore',
              label: m.videoRestore,
              destructive: true,
              disabled: !isModified,
              onSelect: () => restore(vIdx),
            },
          ]

          return (
            <li className="admin-video-row" key={`video-row-${vIdx}`}>
              <div className="admin-video-row__thumb">
                {thumbVal ? (
                  <img src={thumbVal} alt="" width={60} height={75} loading="lazy" decoding="async" />
                ) : (
                  <ImageIcon size={18} aria-hidden="true" />
                )}
              </div>

              <div className="admin-video-row__text">
                <div className="admin-video-row__title">
                  <h3>{displayName}</h3>
                  {isModified && <span className="admin-media-modified-dot">{modifiedLabel}</span>}
                </div>
                {levelVal && <p>{levelVal}</p>}
              </div>

              <span className={`admin-video-status ${hasVideo ? 'is-ready' : 'is-empty'}`}>
                {hasVideo ? m.videoReady : m.videoNone}
              </span>

              <div className="admin-video-row__actions">
                <button
                  type="button"
                  className="button button-outline admin-video-row__edit"
                  onClick={(e) => {
                    editTriggerRef.current = e.currentTarget
                    setEditing(vIdx)
                  }}
                  aria-label={`${m.videoEdit} — ${displayName}`}
                >
                  {m.videoEdit}
                </button>
                <AdminRowMenu
                  trigger="icon"
                  label={m.actionsAria.replace('{name}', displayName)}
                  items={items}
                />
              </div>
            </li>
          )
        })}
      </ul>

      <Modal
        open={editIndex !== null}
        onClose={() => setEditing(null)}
        title={editIndex !== null ? `${m.videoDialogTitle} — ${editDisplayName}` : m.videoDialogTitle}
        closeLabel={m.videoDone}
      >
        {editIndex !== null && editPaths && (
          <div className="admin-video-dialog">
            <div className="admin-video-dialog__photo">
              <div className="admin-video-dialog__frame">
                {editThumbVal ? (
                  <img src={editThumbVal} alt={editDisplayName} width={400} height={500} />
                ) : (
                  <span className="admin-video-dialog__empty">
                    <ImageIcon size={20} aria-hidden="true" />
                    {m.noImage}
                  </span>
                )}
              </div>
              <div className="admin-video-dialog__photo-actions">
                <button type="button" className="button button-outline" onClick={() => onBrowse(editPaths.thumb)}>
                  <FolderOpen size={14} aria-hidden="true" />
                  <span>{m.chooseLibrary}</span>
                </button>
                <label className="button button-outline admin-video-dialog__upload" aria-busy={uploading || undefined}>
                  <Upload size={14} aria-hidden="true" />
                  <span>{uploading ? m.uploading : m.uploadPhoto}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="admin-sr-file-input"
                    disabled={uploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      e.target.value = ''
                      if (file) {
                        void upload(
                          file,
                          (url) => setField(contentLocale, editPaths.thumb, url),
                          editDisplayName,
                        )
                      }
                    }}
                  />
                </label>
                {overrides[editPaths.thumb] && (
                  <button
                    type="button"
                    className="button button-outline"
                    onClick={() => {
                      clearField(contentLocale, editPaths.thumb)
                      announce(`${editDisplayName} · ${resetLabel}`)
                    }}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>{m.resetDefault}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="admin-video-dialog__fields">
              <div className="admin-video-dialog__field">
                <label htmlFor={`${baseId}-name`}>{m.studentName}</label>
                <input
                  id={`${baseId}-name`}
                  type="text"
                  value={editNameVal}
                  placeholder={m.studentPlaceholder}
                  onChange={(e) => {
                    setField(contentLocale, editPaths.name, e.target.value)
                    announce(`${m.studentName} ${editIndex + 1} · ${modifiedLabel}`)
                  }}
                />
              </div>

              <div className="admin-video-dialog__field">
                <label htmlFor={`${baseId}-level`}>{m.badgeLevel}</label>
                <input
                  id={`${baseId}-level`}
                  type="text"
                  value={editLevelVal}
                  placeholder={m.levelPlaceholder}
                  onChange={(e) => {
                    setField(contentLocale, editPaths.level, e.target.value)
                    announce(`${m.badgeLevel} ${editIndex + 1} · ${modifiedLabel}`)
                  }}
                />
              </div>

              <div className="admin-video-dialog__field">
                <label htmlFor={`${baseId}-video`}>{m.videoLabel}</label>
                <input
                  id={`${baseId}-video`}
                  type="text"
                  value={editVideoVal}
                  placeholder={m.videoPlaceholder}
                  onChange={(e) => {
                    setField(contentLocale, editPaths.video, e.target.value)
                    announce(`${m.videoLabel} ${editIndex + 1} · ${modifiedLabel}`)
                  }}
                  onBlur={() => {
                    // Keep the stored value canonical (the 11-char ID) so any
                    // YouTube link shape, Shorts included, plays and fits the
                    // generic copy field later.
                    const id = youtubeVideoId(editVideoVal)
                    if (id && id !== editVideoVal) {
                      setField(contentLocale, editPaths.video, id)
                      announce(`${m.videoLabel} ${editIndex + 1} · ${modifiedLabel}`)
                    }
                  }}
                />
                <div className="admin-video-dialog__link-status">
                  <span className={`admin-video-status ${editHasVideo ? 'is-ready' : 'is-empty'}`}>
                    {editHasVideo ? m.videoReady : m.videoNone}
                  </span>
                  {editHasVideo && (
                    <button
                      type="button"
                      className="admin-video-link-play"
                      onClick={() => onPreviewVideo(editVideoVal)}
                    >
                      <Play size={13} fill="currentColor" aria-hidden="true" />
                      <span>{m.testPlay}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="admin-video-dialog__footer">
              <button type="button" className="button button-primary" onClick={() => setEditing(null)}>
                {m.videoDone}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
