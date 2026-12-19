import { useAdminContent } from '../store/adminContent'
import { useLandingContent } from '../store/landingContent'
import { useMediaLibrary } from '../store/mediaLibrary'
import { usePageLayoutStore } from '../store/pageLayout'
import { useSiteSettings } from '../store/siteSettings'

/**
 * The browser's side of the content server.
 *
 * Publishing is an explicit action, not a background sync. That is deliberate:
 * the console edits a local working copy, and one click decides whether
 * visitors see it. A silent auto-push would turn every keystroke into a
 * deployment and make a half-written headline live.
 *
 * Revisions are remembered per namespace, so a publish that arrives after
 * somebody else saved is refused with 409 instead of overwriting them.
 */

const REVS_KEY = 'oh-content-revs'

export type PublishFailureReason =
  | 'offline'
  | 'unauthorized'
  | 'conflict'
  | 'rejected'
  | 'oversized'
  | 'failed'

export type PublishOutcome =
  | { ok: true; revs: Record<string, number> }
  | { ok: false; reason: PublishFailureReason }

/**
 * Every refusal the server can answer with maps to a reason the console can
 * explain. Anything unrecognised is still a failure: a publish is only
 * successful when the server confirmed every document.
 */
function failureReasonFor(status: number): PublishFailureReason {
  if (status === 401) return 'unauthorized'
  if (status === 409) return 'conflict'
  if (status === 422) return 'rejected'
  if (status === 413) return 'oversized'
  return 'failed'
}

type Revs = Record<string, number>

function readRevs(): Revs {
  try {
    const parsed = JSON.parse(localStorage.getItem(REVS_KEY) ?? '{}') as unknown
    return typeof parsed === 'object' && parsed !== null ? (parsed as Revs) : {}
  } catch {
    return {}
  }
}

function writeRevs(revs: Revs) {
  try {
    localStorage.setItem(REVS_KEY, JSON.stringify(revs))
  } catch {
    // A browser with no storage simply re-reads revisions on the next publish.
  }
}

/** Everything the console can put on the server, in the server's namespaces. */
export function localDocuments(): { key: string; body: unknown }[] {
  const landing = useLandingContent.getState()
  const content = useAdminContent.getState()
  const media = useMediaLibrary.getState()
  const settings = useSiteSettings.getState()
  const pages = usePageLayoutStore.getState()
  return [
    { key: 'landing', body: landing.overrides },
    { key: 'pages', body: pages.layouts },
    { key: 'records.courses', body: content.records.courses },
    { key: 'records.stories', body: content.records.stories },
    { key: 'records.team', body: content.records.team },
    { key: 'records.testimonials', body: content.records.testimonials },
    { key: 'blog', body: content.blogPosts },
    { key: 'media', body: media.entries },
    // SMTP details stay in this browser: a content document is not a secret store.
    {
      key: 'settings',
      body: {
        general: settings.general,
        theme: settings.theme,
        enabledLocales: settings.enabledLocales,
        defaultLocale: settings.defaultLocale,
        seo: settings.seo,
      },
    },
  ]
}

function applyLanding(body: unknown) {
  useLandingContent.getState().applyRemote(body)
}

function applyRecords(records: Record<string, unknown>, blog: unknown) {
  useAdminContent.getState().applyRemote({ records, blogPosts: blog })
}

/** Clears the working-copy flag on every published namespace. */
function markAllClean() {
  useLandingContent.getState().clearDirty()
  useAdminContent.getState().clearDirty()
  useMediaLibrary.getState().clearDirty()
  useSiteSettings.getState().clearDirty()
  usePageLayoutStore.getState().clearDirty()
}

function isPreviewRequest(): boolean {
  if (typeof window === 'undefined' || !window.location) return false
  return new URLSearchParams(window.location.search).get('preview') === '1'
}

/**
 * One attempt per page load. The layout mounts on every navigation, and a
 * request each time would be a wasted round trip for content that cannot
 * change mid-session.
 */
let pending: Promise<boolean> | null = null

export function loadPublicContentOnce() {
  if (!pending) {
    const attempt = loadPublicContent()
    pending = attempt
    // A failed attempt is not cached: the next mount (or a `?preview=1`
    // navigation) gets a fresh request instead of a permanently dead page.
    void attempt.then((ok) => {
      if (!ok && pending === attempt) pending = null
    })
  }
  return pending
}

/**
 * What an anonymous visitor gets: published content only. Any namespace the
 * server has never stored arrives as null and is left to the authored
 * defaults, so a fresh deployment still shows the site as written.
 */
export async function loadPublicContent(preview = isPreviewRequest()): Promise<boolean> {
  // The check is inside the function whose promise is cached, so `?preview=1`
  // cannot be bypassed by a call to `loadPublicContentOnce()`.
  if (preview) return true
  try {
    const response = await fetch('/api/content', { credentials: 'same-origin' })
    if (!response.ok) return false
    const data = (await response.json()) as {
      landing?: unknown | null
      pages?: unknown | null
      settings?: unknown | null
      records?: Record<string, unknown | null>
      blog?: unknown | null
    }
    // Re-check at apply time: an edit may have landed while the fetch was open.
    if (data.landing && !useLandingContent.getState().dirty) applyLanding(data.landing)
    if (data.pages && !usePageLayoutStore.getState().dirty) usePageLayoutStore.getState().applyRemote(data.pages)
    if ((data.records || data.blog) && !useAdminContent.getState().dirty) applyRecords(data.records ?? {}, data.blog ?? [])
    if (data.settings && !useSiteSettings.getState().dirty) useSiteSettings.getState().applyRemote(data.settings)
    return true
  } catch {
    return false
  }
}

async function putDocument(key: string, body: unknown, rev: number | null) {
  return fetch(`/api/admin/documents/${key}`, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ body, rev }),
  })
}

export async function publishLocal(): Promise<PublishOutcome> {
  const revs = readRevs()
  const next = { ...revs }

  // Stops at the first refusal: a half-published site is worse than an
  // explicit error. Revisions of the documents that did land are saved before
  // returning, so the retry carries the server's revisions instead of
  // colliding with them (409) on every attempt.
  for (const document of localDocuments()) {
    let response: Response
    try {
      response = await putDocument(document.key, document.body, revs[document.key] ?? null)
    } catch {
      writeRevs(next)
      return { ok: false, reason: 'offline' }
    }
    if (!response.ok) {
      writeRevs(next)
      return { ok: false, reason: failureReasonFor(response.status) }
    }
    let data: { rev?: unknown }
    try {
      data = (await response.json()) as { rev?: unknown }
    } catch {
      writeRevs(next)
      return { ok: false, reason: 'failed' }
    }
    if (typeof data.rev !== 'number') {
      writeRevs(next)
      return { ok: false, reason: 'failed' }
    }
    next[document.key] = data.rev
  }

  writeRevs(next)
  // Only a fully successful pass makes the local copy "published". A partial
  // failure keeps every flag set so a public tab cannot pick up half the work.
  markAllClean()
  return { ok: true, revs: next }
}

/** Replaces the local working copy with what the server holds. */
export async function pullServer(): Promise<PublishOutcome> {
  try {
    const response = await fetch('/api/admin/documents', { credentials: 'same-origin' })
    if (response.status === 401) return { ok: false, reason: 'unauthorized' }
    if (!response.ok) return { ok: false, reason: 'offline' }
    const docs = (await response.json()) as Record<string, { body: unknown; rev: number }>
    const revs = readRevs()

    if (docs.landing) applyLanding(docs.landing.body)
    if (docs['records.courses'] || docs['records.stories'] || docs['records.team'] || docs['records.testimonials'] || docs.blog) {
      applyRecords(
        {
          courses: docs['records.courses']?.body,
          stories: docs['records.stories']?.body,
          team: docs['records.team']?.body,
          testimonials: docs['records.testimonials']?.body,
        },
        docs.blog?.body ?? [],
      )
    }
    if (docs.media) useMediaLibrary.getState().applyRemote(docs.media.body)
    if (docs.settings) useSiteSettings.getState().applyRemote(docs.settings.body)
    if (docs.pages) usePageLayoutStore.getState().applyRemote(docs.pages.body)

    for (const [key, doc] of Object.entries(docs)) revs[key] = doc.rev
    writeRevs(revs)
    markAllClean()
    return { ok: true, revs }
  } catch {
    return { ok: false, reason: 'offline' }
  }
}

/**
 * Tells the login page which world it is standing in, before it shows anything.
 *
 * The demo gate exists for a machine with **no database**: the API cannot
 * answer, or it answers 503 because `DATABASE_URL` is missing. When the API
 * answers 200 there is a real operator account behind it, and the bundled demo
 * password is simply wrong — advertising it there sends the operator into a
 * 401 they cannot get out of.
 */
export async function apiState(): Promise<'server' | 'demo'> {
  try {
    const response = await fetch('/api/content', { credentials: 'same-origin' })
    return response.ok ? 'server' : 'demo'
  } catch {
    return 'demo'
  }
}

export type LoginResult = 'ok' | 'invalid' | 'throttled' | 'offline'

export async function signIn(email: string, password: string): Promise<LoginResult> {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (response.ok) return 'ok'
    if (response.status === 401) return 'invalid'
    if (response.status === 429) return 'throttled'
    return 'offline'
  } catch {
    return 'offline'
  }
}

export async function signOut() {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
    })
  } catch {
    // Nothing to clean up when the network is already gone.
  }
}

/**
 * Tells the three states apart on purpose. "No session" and "no server" look
 * the same to a fetch that only checks ok/not-ok, but they need different
 * answers from the operator: sign in, or keep working locally.
 */
export async function sessionStatus(): Promise<{ state: 'online' | 'signed-out' | 'offline'; email: string | null }> {
  try {
    const response = await fetch('/api/auth/session', { credentials: 'same-origin' })
    if (response.status === 401) return { state: 'signed-out', email: null }
    if (!response.ok) return { state: 'offline', email: null }
    const data = (await response.json()) as { email?: string }
    return { state: 'online', email: data.email ?? null }
  } catch {
    return { state: 'offline', email: null }
  }
}
