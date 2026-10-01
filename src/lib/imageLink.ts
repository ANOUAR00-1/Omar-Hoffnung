/**
 * The admin's image fields are links, not uploads. Accept http(s) only: a
 * `data:` URI passes a native URL check and then blows the localStorage quota
 * on save, which no persist call in this app catches. Empty is valid and means
 * "no image".
 */
export function isUsableImageLink(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return true
  try {
    const url = new URL(trimmed)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
