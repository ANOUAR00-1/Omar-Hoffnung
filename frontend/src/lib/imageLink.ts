/**
 * The admin's image fields accept http(s) links and locally uploaded images.
 * Uploaded files are resized in the browser and stored as bounded data URLs so
 * they survive a reload and can be published with the rest of the content.
 * `data:text/html` and other executable payloads are never accepted.
 */

export const MAX_IMAGE_LINK_LENGTH = 1_500_000
const DATA_IMAGE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/

export function isUsableImageLink(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return true
  if (DATA_IMAGE.test(trimmed)) return trimmed.length <= MAX_IMAGE_LINK_LENGTH
  try {
    const url = new URL(trimmed)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

// CDNs hand out the same photo at many sizes (`?w=1200&q=85` in the library,
// `?w=2000&q=80` for the hero). Those params say how to render the image, not
// which image it is, so two links that differ only by them are the same photo.
const RESIZE_PARAMS = /^(w|h|q|fit|crop|fm|auto|dpr|ixlib|cs|s|ar|quality|width|height|resize|format|bg|rect)$/i

/** A stable identity for an image link, or '' when the value is not an image. */
export function imageIdentity(value: string): string {
  const trimmed = value.trim()
  if (!trimmed || DATA_IMAGE.test(trimmed)) return trimmed
  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
    const kept = [...url.searchParams.entries()]
      .filter(([key]) => !RESIZE_PARAMS.test(key))
      .sort(([a], [b]) => a.localeCompare(b))
    const query = kept.length ? `?${kept.map(([k, v]) => `${k}=${v}`).join('&')}` : ''
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}${query}`
  } catch {
    return ''
  }
}

/** True when two links point at the same photo regardless of size/quality. */
export function sameImageSource(a: string, b: string): boolean {
  const left = imageIdentity(a)
  return left !== '' && left === imageIdentity(b)
}
