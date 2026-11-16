import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, Trash2, X } from 'lucide-react'
import { useMediaLibrary, type MediaEntry } from '../../store/mediaLibrary'
import { readImageFile } from '../../lib/imageUpload'
import { sameImageSource } from '../../lib/imageLink'

interface AdminMediaPickerProps {
  open: boolean
  onClose: () => void
  onPick: (url: string, alt: string) => void
  /** Photo currently used by the slot being edited; marked in the grid. */
  currentUrl?: string
  /** Authored default of that slot, offered even when it is not in the library. */
  defaultUrl?: string
  labels: {
    title: string
    search: string
    allFolders: string
    folder: string
    use: string
    close: string
    empty: string
    upload: string
    uploadHint: string
    uploadError: string
    uploading: string
    current: string
    original: string
    delete: string
    confirmDelete: string
    confirmDeleteInUse: string
    cancel: string
    removed: string
  }
}

type PickerTile = {
  key: string
  url: string
  alt: string
  name: string
  folder: string
  badge: string
  entry: MediaEntry | null
}

/**
 * Chooses an image from the media library instead of making the operator
 * retype a URL. Same in-place native <dialog> rule as the wizard: the console
 * theme resolves by DOM ancestry, and showModal() gives the focus trap for free.
 *
 * The slot being edited is part of the dialog, not just its title: the photo
 * it shows now and its authored original stay visible at the top even when
 * they are not library entries (hero defaults live at another URL, uploads can
 * be removed from the library), and every library image can be deleted from
 * here instead of sending the operator back to the Media library page.
 */
export function AdminMediaPicker({ open, onClose, onPick, currentUrl, defaultUrl, labels }: AdminMediaPickerProps) {
  const entries = useMediaLibrary((state) => state.entries)
  const addEntry = useMediaLibrary((state) => state.addEntry)
  const deleteEntry = useMediaLibrary((state) => state.deleteEntry)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const [term, setTerm] = useState('')
  const [folder, setFolder] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [pendingDelete, setPendingDelete] = useState<MediaEntry | null>(null)
  const [removed, setRemoved] = useState('')

  const upload = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const image = await readImageFile(file)
      addEntry({ url: image.url, alt: image.alt || labels.title, folder: 'uploads' })
      onPick(image.url, image.alt)
    } catch {
      setError(labels.uploadError)
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    if (open) {
      setTerm('')
      setFolder('')
      setError('')
      setPendingDelete(null)
      setRemoved('')
    }
  }, [open])

  const folders = useMemo(() => [...new Set(entries.map((entry) => entry.folder).filter(Boolean))], [entries])
  const filtering = Boolean(term.trim() || folder)

  const current = (currentUrl ?? '').trim()
  const original = (defaultUrl ?? '').trim()

  const visible = useMemo(() => {
    const needle = term.trim().toLowerCase()
    return entries.filter((entry) => {
      if (folder && entry.folder !== folder) return false
      if (!needle) return true
      return entry.url.toLowerCase().includes(needle) || entry.alt.toLowerCase().includes(needle)
    })
  }, [entries, folder, term])

  // The slot's own photos are pinned above the library while browsing it:
  // they answer "what does this slide use now / originally?" without searching.
  // A photo that is already in the library is not repeated — the library copy
  // carries the badge instead, even when the two links differ by size params.
  const pinned = useMemo<PickerTile[]>(() => {
    if (filtering) return []
    const inLibrary = (url: string) => entries.some((entry) => sameImageSource(entry.url, url))
    const tiles: PickerTile[] = []
    if (current && !inLibrary(current)) {
      tiles.push({
        key: 'pinned-current',
        url: current,
        alt: labels.current,
        name: labels.current,
        folder: '',
        badge: labels.current,
        entry: null,
      })
    }
    if (original && !sameImageSource(original, current) && !inLibrary(original)) {
      tiles.push({
        key: 'pinned-original',
        url: original,
        alt: labels.original,
        name: labels.original,
        folder: '',
        badge: labels.original,
        entry: null,
      })
    }
    return tiles
  }, [current, entries, filtering, labels.current, labels.original, original])

  const libraryTiles = useMemo<PickerTile[]>(
    () =>
      visible.map((entry) => {
        const badge = current && sameImageSource(entry.url, current)
          ? labels.current
          : original && sameImageSource(entry.url, original)
            ? labels.original
            : ''
        return {
          key: entry.id,
          url: entry.url,
          alt: entry.alt,
          name: entry.alt || entry.folder || entry.url,
          folder: entry.folder,
          badge,
          entry,
        }
      }),
    [current, labels.current, labels.original, original, visible],
  )

  const confirmDelete = () => {
    if (!pendingDelete) return
    const name = pendingDelete.alt || pendingDelete.folder || pendingDelete.url
    deleteEntry(pendingDelete.id)
    setPendingDelete(null)
    setRemoved(`${labels.removed} ${name}`)
    // The trash button lived inside the row that just vanished.
    requestAnimationFrame(() => searchRef.current?.focus())
  }

  const renderTile = (tile: PickerTile) => {
    const isCurrent = tile.badge === labels.current
    return (
      <li className={`admin-picker__item${isCurrent ? ' is-current' : ''}`} key={tile.key}>
        <button
          type="button"
          className="admin-picker__tile"
          onClick={() => onPick(tile.url, tile.alt)}
          aria-label={`${labels.use} — ${tile.name}${tile.badge ? ` (${tile.badge})` : ''}`}
        >
          <span className="admin-picker__thumb">
            <img src={tile.url} alt="" width={180} height={135} loading="lazy" decoding="async" />
            {tile.badge && <span className="admin-picker__badge">{tile.badge}</span>}
          </span>
          <span className="admin-picker__meta">
            <span className="admin-picker__name">{tile.name}</span>
            <span className="admin-picker__action">{labels.use}</span>
          </span>
        </button>
        {tile.entry && (
          <button
            type="button"
            className="admin-picker__remove"
            aria-label={`${labels.delete} — ${tile.name}`}
            title={labels.delete}
            onClick={() => {
              setRemoved('')
              setPendingDelete(tile.entry)
            }}
          >
            <Trash2 size={15} aria-hidden="true" />
          </button>
        )}
      </li>
    )
  }

  if (!open) return null

  const nothingToShow = pinned.length === 0 && libraryTiles.length === 0
  const deletingInUse = Boolean(pendingDelete && current && sameImageSource(pendingDelete.url, current))

  return <dialog
    ref={dialogRef}
    className="ui-dialog admin-picker"
    aria-labelledby="admin-picker-title"
    onClose={onClose}
    onClick={(event) => { if (event.target === event.currentTarget) onClose() }}
  >
    <section className="ui-modal admin-picker__sheet">
      <header className="admin-picker__head">
        <h2 id="admin-picker-title">{labels.title}</h2>
        <button type="button" className="admin-picker__close" onClick={onClose} aria-label={labels.close}>
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="admin-picker__upload">
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="visually-hidden"
          onChange={(event) => void upload(event.target.files?.[0])}
        />
        <button type="button" className="button button-outline" disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? labels.uploading : labels.upload}
        </button>
        <span className="admin-picker__hint">{labels.uploadHint}</span>
        {error && <p className="field-error" role="alert">{error}</p>}
      </div>

      <div className="admin-picker__filters">
        <label className="admin-picker__search">
          <Search size={15} aria-hidden="true" />
          <span className="visually-hidden">{labels.search}</span>
          <input
            ref={searchRef}
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder={labels.search}
          />
        </label>
        <label className="admin-picker__folder">
          <span>{labels.folder}</span>
          <select value={folder} onChange={(event) => setFolder(event.target.value)}>
            <option value="">{labels.allFolders}</option>
            {folders.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
      </div>

      {pendingDelete && (
        <div className="admin-picker__confirm" role="alertdialog" aria-labelledby="admin-picker-confirm-title" aria-describedby="admin-picker-confirm-desc">
          <div className="admin-picker__confirm-text">
            <strong id="admin-picker-confirm-title">{labels.confirmDelete}</strong>
            <span id="admin-picker-confirm-desc">
              « {pendingDelete.alt || pendingDelete.folder || labels.title} »
              {deletingInUse && <> — {labels.confirmDeleteInUse}</>}
            </span>
          </div>
          <div className="admin-picker__confirm-actions">
            <button type="button" className="button button-outline" autoFocus onClick={() => setPendingDelete(null)}>
              {labels.cancel}
            </button>
            <button type="button" className="button button-danger" onClick={confirmDelete}>
              {labels.delete}
            </button>
          </div>
        </div>
      )}

      <p className="visually-hidden" role="status" aria-live="polite">{removed}</p>

      {nothingToShow
        ? <p className="admin-picker__empty">{labels.empty}</p>
        : <ul className="admin-picker__grid">
          {pinned.map(renderTile)}
          {libraryTiles.map(renderTile)}
        </ul>}
    </section>
  </dialog>
}
