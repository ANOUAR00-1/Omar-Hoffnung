import { create } from 'zustand'
import { CheckCircle2, UploadCloud, X } from 'lucide-react'
import { publishLocal, type PublishOutcome } from '../../lib/contentClient'
import { useAdminContent } from '../../store/adminContent'
import { useAdminLocaleValue } from '../../store/adminLocale'
import { useLandingContent } from '../../store/landingContent'
import { useMediaLibrary } from '../../store/mediaLibrary'
import { usePageLayoutStore } from '../../store/pageLayout'
import { useSiteSettings } from '../../store/siteSettings'
import { getAdminCopy } from '../../data/adminCopy'

/**
 * One publish action shared by the top bar and the sticky bar.
 *
 * The five content stores each keep a `dirty` flag that `publishLocal()` clears
 * only when the whole document set reached the server. Counting those flags —
 * not the override maps — is what makes the "unpublished" claim disappear the
 * moment publishing succeeds, while edited fields stay edited.
 */
export function usePendingCount(): number {
  const landing = useLandingContent((state) => state.dirty)
  const admin = useAdminContent((state) => state.dirty)
  const media = useMediaLibrary((state) => state.dirty)
  const settings = useSiteSettings((state) => state.dirty)
  const layout = usePageLayoutStore((state) => state.dirty)
  return Number(landing) + Number(admin) + Number(media) + Number(settings) + Number(layout)
}

type PublishState = {
  busy: boolean
  result: PublishOutcome | null
  publish: () => Promise<PublishOutcome>
  dismiss: () => void
}

export const usePublishStore = create<PublishState>()((set, get) => ({
  busy: false,
  result: null,
  dismiss: () => set({ result: null }),
  publish: async () => {
    if (get().busy) return { ok: false, reason: 'offline' }
    set({ busy: true })
    try {
      const outcome = await publishLocal()
      set({ busy: false, result: outcome })
      return outcome
    } catch {
      const outcome: PublishOutcome = { ok: false, reason: 'offline' }
      set({ busy: false, result: outcome })
      return outcome
    }
  },
}))

export function usePublish() {
  const busy = usePublishStore((state) => state.busy)
  const result = usePublishStore((state) => state.result)
  const publish = usePublishStore((state) => state.publish)
  const dismiss = usePublishStore((state) => state.dismiss)
  return { busy, result, publish, dismiss }
}

/** Plain-language sentence for a publish attempt, in the console language. */
export function publishOutcomeMessage(result: PublishOutcome | null, copy: ReturnType<typeof getAdminCopy>): string {
  const t = copy.siteSettings.publish
  if (!result) return ''
  if (result.ok) return copy.publishBar.published
  return t[result.reason]
}

/**
 * Sticky bar at the bottom of the workspace. It only appears when there is
 * something to publish or a result to report, so the teacher always knows
 * whether the public site already shows their edits.
 */
export function PublishBar() {
  const locale = useAdminLocaleValue()
  const copy = getAdminCopy(locale)
  const pending = usePendingCount()
  const { busy, result, publish, dismiss } = usePublish()

  const hasResult = result !== null && !busy
  if (!busy && pending === 0 && !hasResult) return null

  const succeeded = result?.ok === true && !busy && pending === 0
  const failed = result !== null && !result.ok && !busy
  // A success notice gives way as soon as new edits are waiting; a failure
  // stays visible so "Publish" doubles as the retry button.
  const showOutcome = !busy && result !== null && (pending === 0 || failed)
  const showPublish = busy || pending > 0 || failed
  const text = busy
    ? copy.publishBar.publishing
    : showOutcome && result
      ? publishOutcomeMessage(result, copy)
      : copy.publishBar.pending

  return (
    <div
      className={`admin-publish-bar${succeeded ? ' is-success' : ''}${failed ? ' is-error' : ''}`}
      role="region"
      aria-label={copy.publishBar.statusAria}
    >
      <span className="admin-publish-bar__status" role="status" aria-live="polite">
        {succeeded && <CheckCircle2 size={16} aria-hidden="true" />}
        <span>{text}</span>
      </span>
      {showPublish && (
        <button
          type="button"
          className="admin-publish-bar__btn"
          disabled={busy || pending === 0}
          onClick={() => void publish()}
        >
          <UploadCloud size={15} aria-hidden="true" />
          <span>{busy ? copy.publishBar.publishing : copy.pages.publish}</span>
        </button>
      )}
      {hasResult && (
        <button
          type="button"
          className="admin-publish-bar__close"
          onClick={dismiss}
          aria-label={copy.detail.close}
          title={copy.detail.close}
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
