const HTTPS_PROTOCOL = 'https:'

export function safeHttpsUrl(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback

  try {
    const url = new URL(value)
    if (url.protocol !== HTTPS_PROTOCOL || !url.hostname || url.username || url.password) return fallback
    return url.toString()
  } catch {
    return fallback
  }
}

export function safeTelephoneHref(value: unknown, fallback: string): string {
  if (typeof value !== 'string' || !value.toLowerCase().startsWith('tel:')) return fallback

  const number = value.slice(4).replace(/[\s().-]/g, '')
  return /^\+?[0-9]{3,15}$/.test(number) ? `tel:${number}` : fallback
}
