/**
 * Extracts the 11-character YouTube video ID from anything an operator might
 * paste: a bare ID, youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, /embed/ID
 * or /live/ID (with m./music./www. hosts and any extra query params). Returns
 * '' when the value is not a usable YouTube video reference, so callers never
 * send a malformed link to the embed player.
 */
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/
const YOUTUBE_HOST = /^(?:(?:www|m|music)\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com)\//i

export function youtubeVideoId(value: string | null | undefined): string {
  const raw = (value ?? '').trim()
  if (!raw) return ''
  if (YOUTUBE_ID.test(raw)) return raw

  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw)
  const candidate = hasScheme ? raw : YOUTUBE_HOST.test(raw) ? `https://${raw}` : ''
  if (!candidate) return ''

  let url: URL
  try {
    url = new URL(candidate)
  } catch {
    return ''
  }

  const host = url.hostname.toLowerCase().replace(/^(?:www|m|music)\./, '')
  const segments = url.pathname.split('/').filter(Boolean)
  let id = ''
  if (host === 'youtu.be') {
    id = segments[0] ?? ''
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (segments[0] === 'watch') id = url.searchParams.get('v') ?? ''
    else if (segments[0] === 'shorts' || segments[0] === 'embed' || segments[0] === 'live' || segments[0] === 'v') {
      id = segments[1] ?? ''
    }
  }
  return YOUTUBE_ID.test(id) ? id : ''
}
