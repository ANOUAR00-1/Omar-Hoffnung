// Secure-context-safe unique id.
//
// `crypto.randomUUID()` throws in non-secure contexts (plain http, file://),
// which would crash submit/save paths. Prefer it when available, otherwise
// fall back to a timestamp + random suffix. Ids only need local uniqueness.
export function newId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  } catch {
    // fall through to the Math.random fallback below
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}
